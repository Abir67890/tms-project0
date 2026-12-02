/* ============================================================================
   ErgoAI TMS — Secure Local Desktop Auth Client
   ----------------------------------------------------------------------------
   Mode: frontend/local only
   Storage: localStorage
   Security:
   - SHA-256 password hash + unique salt
   - lock account after repeated failed attempts
   - persistent session
   - security event journal
   - no fetch, no backend dependency
   ============================================================================ */

const STORAGE_KEY = "ergoai_tms_secure_auth_v1";
const SESSION_KEY = "ergoai_tms_secure_session_v1";

const DEFAULT_SETTINGS = {
  mode: "browser-dev",
  lastWorkspace: "main",
  lastRoute: "dashboard",
  autoLockMinutes: 10,
  theme: "dark",
};

function nowIso() {
  return new Date().toISOString();
}

function safeJsonParse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function createId(prefix = "id") {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function normalizeIdentifier(value) {
  return String(value || "").trim().toLowerCase();
}

function isBrowser() {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function assertBrowserStorage() {
  if (!isBrowser()) {
    throw new Error("Stockage local indisponible dans cet environnement.");
  }
}

async function sha256(text) {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Crypto API indisponible. Utilise HTTPS ou localhost.");
  }

  const input = new TextEncoder().encode(String(text));
  const hash = await crypto.subtle.digest("SHA-256", input);

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function loadStore() {
  if (!isBrowser()) {
    return {
      accounts: [],
      securityEvents: [],
      appSettings: DEFAULT_SETTINGS,
    };
  }

  const store = safeJsonParse(localStorage.getItem(STORAGE_KEY), null);

  if (!store || typeof store !== "object") {
    return {
      accounts: [],
      securityEvents: [],
      appSettings: DEFAULT_SETTINGS,
    };
  }

  return {
    accounts: Array.isArray(store.accounts) ? store.accounts : [],
    securityEvents: Array.isArray(store.securityEvents) ? store.securityEvents : [],
    appSettings: {
      ...DEFAULT_SETTINGS,
      ...(store.appSettings || {}),
    },
  };
}

function saveStore(store) {
  assertBrowserStorage();

  const safeStore = {
    accounts: Array.isArray(store.accounts) ? store.accounts : [],
    securityEvents: Array.isArray(store.securityEvents) ? store.securityEvents : [],
    appSettings: {
      ...DEFAULT_SETTINGS,
      ...(store.appSettings || {}),
    },
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(safeStore));
}

function loadSession() {
  if (!isBrowser()) return null;

  const session = safeJsonParse(localStorage.getItem(SESSION_KEY), null);

  if (!session || typeof session !== "object") return null;
  return session;
}

function saveSession(session) {
  assertBrowserStorage();

  if (!session) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function publicAccount(account) {
  if (!account) return null;

  return {
    id: account.id,
    identifier: account.identifier,
    email: account.email || account.identifier,
    username: account.username || account.identifier,
    firstName: account.firstName || "",
    lastName: account.lastName || "",
    avatarPath: account.avatarPath || "",
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
    preferences: account.preferences || DEFAULT_SETTINGS,
  };
}

function pushSecurityEvent(store, type, message, meta = {}) {
  const event = {
    id: createId("evt"),
    type,
    message,
    meta,
    createdAt: nowIso(),
  };

  store.securityEvents = [event, ...(store.securityEvents || [])].slice(0, 120);

  return event;
}

function findAccount(store, identifier) {
  const normalized = normalizeIdentifier(identifier);

  return (store.accounts || []).find((account) => {
    return (
      normalizeIdentifier(account.identifier) === normalized ||
      normalizeIdentifier(account.email) === normalized ||
      normalizeIdentifier(account.username) === normalized
    );
  });
}

function isAccountLocked(account) {
  if (!account?.lockedUntil) return false;
  return new Date(account.lockedUntil).getTime() > Date.now();
}

function getLockRemainingSeconds(account) {
  if (!account?.lockedUntil) return 0;
  const remaining = Math.ceil((new Date(account.lockedUntil).getTime() - Date.now()) / 1000);
  return Math.max(0, remaining);
}

function buildSnapshot() {
  const store = loadStore();
  const session = loadSession();

  return {
    hasAccounts: store.accounts.length > 0,
    activeSession: session,
    securityEvents: store.securityEvents || [],
    appSettings: {
      ...DEFAULT_SETTINGS,
      ...(store.appSettings || {}),
    },
  };
}

function validatePassword(password) {
  const value = String(password || "");

  if (value.length < 4) {
    throw new Error("Mot de passe trop court. Minimum 4 caractères.");
  }

  return true;
}

function validateIdentifier(identifier) {
  const value = String(identifier || "").trim();

  if (!value) {
    throw new Error("Email ou username obligatoire.");
  }

  if (value.length < 3) {
    throw new Error("Identifiant trop court.");
  }

  return true;
}

export const desktopAuthClient = {
  async bootstrap() {
    const store = loadStore();

    if (!store.appSettings) {
      store.appSettings = DEFAULT_SETTINGS;
    }

    saveStore(store);

    const session = loadSession();

    if (session?.locked) {
      return buildSnapshot();
    }

    if (session?.lastActivityAt) {
      const autoLockMinutes = Number(store.appSettings?.autoLockMinutes || 10);
      const lastActivity = new Date(session.lastActivityAt).getTime();
      const expired = Date.now() - lastActivity > autoLockMinutes * 60 * 1000;

      if (expired) {
        const lockedSession = {
          ...session,
          locked: true,
          lockedAt: nowIso(),
        };

        pushSecurityEvent(store, "session_auto_locked", "Session verrouillée automatiquement.", {
          identifier: session?.account?.identifier,
        });

        saveStore(store);
        saveSession(lockedSession);
      }
    }

    return buildSnapshot();
  },

  async createAccount(form = {}) {
    const store = loadStore();

    const identifier = String(form.identifier || form.email || form.username || "").trim();
    const email = String(form.email || identifier).trim();
    const username = String(form.username || identifier).trim();
    const password = String(form.password || "");
    const confirmPassword = String(form.confirmPassword || form.passwordConfirm || "");
    const recoveryPhrase = String(form.recoveryPhrase || "").trim();

    validateIdentifier(identifier);
    validatePassword(password);

    if (confirmPassword && password !== confirmPassword) {
      throw new Error("La confirmation du mot de passe ne correspond pas.");
    }

    const existing = findAccount(store, identifier);

    if (existing) {
      throw new Error("Un compte existe déjà avec cet email ou username.");
    }

    const salt = createId("salt");
    const passwordHash = await sha256(`${salt}:${password}`);

    const account = {
      id: createId("acc"),
      identifier,
      email,
      username,
      firstName: form.firstName || "",
      lastName: form.lastName || "",
      avatarPath: form.avatarPath || "",
      recoveryPhrase,
      salt,
      passwordHash,
      failedAttempts: 0,
      lockedUntil: null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      preferences: {
        ...DEFAULT_SETTINGS,
      },
    };

    store.accounts = [...store.accounts, account];

    const session = {
      id: createId("session"),
      accountId: account.id,
      account: publicAccount(account),
      preferences: account.preferences,
      createdAt: nowIso(),
      lastActivityAt: nowIso(),
      locked: false,
      rememberMe: true,
    };

    pushSecurityEvent(store, "account_created", "Compte local sécurisé créé.", {
      identifier,
    });

    pushSecurityEvent(store, "login_success", "Connexion locale réussie après création du compte.", {
      identifier,
    });

    saveStore(store);
    saveSession(session);

    return buildSnapshot();
  },

  async login(form = {}) {
    const store = loadStore();

    const identifier = String(form.identifier || "").trim();
    const password = String(form.password || "");
    const rememberMe = Boolean(form.rememberMe);

    validateIdentifier(identifier);

    const account = findAccount(store, identifier);

    if (!account) {
      pushSecurityEvent(store, "login_failed", "Échec de connexion : compte introuvable.", {
        identifier,
      });

      saveStore(store);

      throw new Error("Compte introuvable. Crée d’abord un compte local.");
    }

    if (isAccountLocked(account)) {
      const seconds = getLockRemainingSeconds(account);

      pushSecurityEvent(store, "login_blocked", "Connexion bloquée : compte temporairement verrouillé.", {
        identifier,
        remainingSeconds: seconds,
      });

      saveStore(store);

      throw new Error(`Compte temporairement verrouillé. Réessaie dans ${seconds} secondes.`);
    }

    const candidateHash = await sha256(`${account.salt}:${password}`);

    if (candidateHash !== account.passwordHash) {
      account.failedAttempts = Number(account.failedAttempts || 0) + 1;

      if (account.failedAttempts >= 5) {
        account.lockedUntil = new Date(Date.now() + 5 * 60 * 1000).toISOString();

        pushSecurityEvent(store, "account_locked", "Compte verrouillé pendant 5 minutes après tentatives multiples.", {
          identifier,
          failedAttempts: account.failedAttempts,
        });
      } else {
        pushSecurityEvent(store, "login_failed", "Échec de connexion : mot de passe incorrect.", {
          identifier,
          failedAttempts: account.failedAttempts,
        });
      }

      saveStore(store);

      throw new Error("Mot de passe incorrect.");
    }

    account.failedAttempts = 0;
    account.lockedUntil = null;
    account.updatedAt = nowIso();

    const session = {
      id: createId("session"),
      accountId: account.id,
      account: publicAccount(account),
      preferences: account.preferences || DEFAULT_SETTINGS,
      createdAt: nowIso(),
      lastActivityAt: nowIso(),
      locked: false,
      rememberMe,
    };

    pushSecurityEvent(store, "login_success", "Connexion locale sécurisée réussie.", {
      identifier,
      rememberMe,
    });

    saveStore(store);
    saveSession(session);

    return buildSnapshot();
  },

  async logout() {
    const store = loadStore();
    const session = loadSession();

    if (session?.account?.identifier) {
      pushSecurityEvent(store, "logout", "Déconnexion locale.", {
        identifier: session.account.identifier,
      });

      saveStore(store);
    }

    saveSession(null);

    return buildSnapshot();
  },

  async lockSession() {
    const store = loadStore();
    const session = loadSession();

    if (!session) return buildSnapshot();

    const lockedSession = {
      ...session,
      locked: true,
      lockedAt: nowIso(),
    };

    pushSecurityEvent(store, "session_locked", "Session verrouillée manuellement.", {
      identifier: session?.account?.identifier,
    });

    saveStore(store);
    saveSession(lockedSession);

    return buildSnapshot();
  },

  async unlockSession(password) {
    const store = loadStore();
    const session = loadSession();

    if (!session) {
      throw new Error("Aucune session active.");
    }

    const account = (store.accounts || []).find((item) => item.id === session.accountId);

    if (!account) {
      throw new Error("Compte introuvable.");
    }

    const candidateHash = await sha256(`${account.salt}:${String(password || "")}`);

    if (candidateHash !== account.passwordHash) {
      pushSecurityEvent(store, "unlock_failed", "Échec de déverrouillage : mot de passe incorrect.", {
        identifier: account.identifier,
      });

      saveStore(store);

      throw new Error("Mot de passe incorrect.");
    }

    const unlockedSession = {
      ...session,
      locked: false,
      unlockedAt: nowIso(),
      lastActivityAt: nowIso(),
    };

    pushSecurityEvent(store, "session_unlocked", "Session déverrouillée.", {
      identifier: account.identifier,
    });

    saveStore(store);
    saveSession(unlockedSession);

    return buildSnapshot();
  },

  async touchActivity() {
    const session = loadSession();

    if (session && !session.locked) {
      saveSession({
        ...session,
        lastActivityAt: nowIso(),
      });
    }

    return buildSnapshot();
  },

  async listSecurityEvents(limit = 20) {
    const store = loadStore();
    return (store.securityEvents || []).slice(0, limit);
  },

  async savePreferences(preferences = {}) {
    const store = loadStore();
    const session = loadSession();

    store.appSettings = {
      ...DEFAULT_SETTINGS,
      ...(store.appSettings || {}),
      ...preferences,
      lastWorkspace:
        preferences.lastWorkspace ||
        preferences.lastRoute ||
        store.appSettings?.lastWorkspace ||
        "main",
    };

    if (session) {
      const account = (store.accounts || []).find((item) => item.id === session.accountId);

      if (account) {
        account.preferences = {
          ...(account.preferences || DEFAULT_SETTINGS),
          ...preferences,
        };

        account.updatedAt = nowIso();

        const updatedSession = {
          ...session,
          preferences: account.preferences,
          account: publicAccount(account),
          lastActivityAt: nowIso(),
        };

        saveSession(updatedSession);
      }
    }

    pushSecurityEvent(store, "preferences_saved", "Préférences locales sauvegardées.", preferences);

    saveStore(store);

    return buildSnapshot();
  },

  async updateProfile(profile = {}) {
    const store = loadStore();
    const session = loadSession();

    if (!session) {
      throw new Error("Aucune session active.");
    }

    const account = (store.accounts || []).find((item) => item.id === session.accountId);

    if (!account) {
      throw new Error("Compte introuvable.");
    }

    account.firstName = profile.firstName || "";
    account.lastName = profile.lastName || "";
    account.avatarPath = profile.avatarPath || "";
    account.updatedAt = nowIso();

    const updatedSession = {
      ...session,
      account: publicAccount(account),
      lastActivityAt: nowIso(),
    };

    pushSecurityEvent(store, "profile_updated", "Profil local mis à jour.", {
      identifier: account.identifier,
    });

    saveStore(store);
    saveSession(updatedSession);

    return buildSnapshot();
  },

  async changePassword(form = {}) {
    const store = loadStore();
    const session = loadSession();

    if (!session) {
      throw new Error("Aucune session active.");
    }

    const account = (store.accounts || []).find((item) => item.id === session.accountId);

    if (!account) {
      throw new Error("Compte introuvable.");
    }

    const currentPassword = String(form.currentPassword || "");
    const newPassword = String(form.newPassword || "");
    const confirmPassword = String(form.confirmPassword || "");

    const currentHash = await sha256(`${account.salt}:${currentPassword}`);

    if (currentHash !== account.passwordHash) {
      throw new Error("Mot de passe actuel incorrect.");
    }

    validatePassword(newPassword);

    if (newPassword !== confirmPassword) {
      throw new Error("La confirmation ne correspond pas.");
    }

    const salt = createId("salt");

    account.salt = salt;
    account.passwordHash = await sha256(`${salt}:${newPassword}`);
    account.updatedAt = nowIso();

    pushSecurityEvent(store, "password_changed", "Mot de passe local modifié.", {
      identifier: account.identifier,
    });

    saveStore(store);

    return buildSnapshot();
  },

  async resetPassword(form = {}) {
    const store = loadStore();

    const identifier = String(form.identifier || "").trim();
    const recoveryPhrase = String(form.recoveryPhrase || "");
    const newPassword = String(form.newPassword || "");
    const confirmPassword = String(form.confirmPassword || "");

    validateIdentifier(identifier);

    const account = findAccount(store, identifier);

    if (!account) {
      throw new Error("Compte introuvable.");
    }

    if (account.recoveryPhrase && account.recoveryPhrase !== recoveryPhrase) {
      throw new Error("Phrase de récupération incorrecte.");
    }

    validatePassword(newPassword);

    if (newPassword !== confirmPassword) {
      throw new Error("La confirmation ne correspond pas.");
    }

    const salt = createId("salt");

    account.salt = salt;
    account.passwordHash = await sha256(`${salt}:${newPassword}`);
    account.failedAttempts = 0;
    account.lockedUntil = null;
    account.updatedAt = nowIso();

    pushSecurityEvent(store, "password_reset", "Mot de passe local réinitialisé.", {
      identifier,
    });

    saveStore(store);

    return buildSnapshot();
  },

  async clearLocalSecurityData() {
    assertBrowserStorage();
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SESSION_KEY);

    return {
      hasAccounts: false,
      activeSession: null,
      securityEvents: [],
      appSettings: DEFAULT_SETTINGS,
    };
  },
};

export default desktopAuthClient;