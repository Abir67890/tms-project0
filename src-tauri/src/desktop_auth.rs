use argon2::{
    password_hash::{rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2,
};
use chrono::{DateTime, Duration, Utc};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{collections::HashMap, env, fs, path::PathBuf};
use uuid::Uuid;

const INACTIVITY_TIMEOUT_MS: u64 = 10 * 60 * 1000;
const MAX_FAILED_ATTEMPTS: u32 = 5;
const LOCK_DURATION_MINUTES: i64 = 15;
const SESSION_DURATION_HOURS: i64 = 12;
const REMEMBER_ME_DURATION_DAYS: i64 = 30;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UserPayload {
    pub id: String,
    pub username: String,
    pub email: String,
    pub first_name: String,
    pub last_name: String,
    pub avatar_path: String,
    pub role: String,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PreferencesRecord {
    pub theme: String,
    pub language: String,
    pub last_route: String,
    pub sidebar_collapsed: bool,
    pub auto_lock_minutes: u32,
    pub remember_me: bool,
    pub last_workspace: String,
}

impl Default for PreferencesRecord {
    fn default() -> Self {
        Self {
            theme: "dark".into(),
            language: "fr".into(),
            last_route: "dashboard".into(),
            sidebar_collapsed: false,
            auto_lock_minutes: 10,
            remember_me: false,
            last_workspace: "main".into(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SecurityEventPayload {
    pub id: String,
    pub user_id: Option<String>,
    pub event_type: String,
    pub message: String,
    pub created_at: String,
    pub metadata: Value,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ActiveSessionPayload {
    pub session_id: String,
    pub locked: bool,
    pub user: UserPayload,
    pub preferences: PreferencesRecord,
    pub remember_me: bool,
    pub expires_at: String,
    pub last_activity_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BootstrapPayload {
    pub has_accounts: bool,
    pub active_session: Option<ActiveSessionPayload>,
    pub app_settings: AppSettingsPayload,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppSettingsPayload {
    pub inactivity_timeout_ms: u64,
    pub mode: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateAccountRequest {
    pub first_name: String,
    pub last_name: String,
    pub username: String,
    pub email: String,
    pub password: String,
    pub password_confirmation: String,
    pub recovery_phrase: Option<String>,
    pub remember_me: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LoginRequest {
    pub identifier: String,
    pub password: String,
    pub remember_me: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ChangePasswordRequest {
    pub current_password: String,
    pub new_password: String,
    pub confirm_password: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ResetPasswordRequest {
    pub identifier: String,
    pub recovery_phrase: String,
    pub new_password: String,
    pub confirm_password: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct SavePreferencesRequest {
    pub theme: Option<String>,
    pub language: Option<String>,
    pub last_route: Option<String>,
    pub sidebar_collapsed: Option<bool>,
    pub auto_lock_minutes: Option<u32>,
    pub remember_me: Option<bool>,
    pub last_workspace: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct UpdateProfileRequest {
    pub first_name: Option<String>,
    pub last_name: Option<String>,
    pub avatar_path: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct UserRecord {
    id: String,
    username: String,
    email: String,
    first_name: String,
    last_name: String,
    avatar_path: String,
    role: String,
    password_hash: String,
    recovery_hash: Option<String>,
    created_at: String,
    updated_at: String,
    failed_attempts: u32,
    locked_until: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct SessionRecord {
    id: String,
    user_id: String,
    remember_me: bool,
    status: String,
    created_at: String,
    expires_at: String,
    locked_at: Option<String>,
    last_activity_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
struct StoreRecord {
    users: Vec<UserRecord>,
    sessions: Vec<SessionRecord>,
    preferences: HashMap<String, PreferencesRecord>,
    security_events: Vec<SecurityEventPayload>,
    current_session_id: Option<String>,
}

fn now_iso() -> String {
    Utc::now().to_rfc3339()
}

fn parse_utc(value: &str) -> Option<DateTime<Utc>> {
    DateTime::parse_from_rfc3339(value).ok().map(|item| item.with_timezone(&Utc))
}

fn secure_root() -> Result<PathBuf, String> {
    #[cfg(target_os = "windows")]
    if let Ok(base) = env::var("LOCALAPPDATA") {
        return Ok(PathBuf::from(base).join("ErgoAI_TMS_Desktop"));
    }
    let home = env::var("HOME").map_err(|_| "Impossible de determiner le dossier applicatif local".to_string())?;
    Ok(PathBuf::from(home).join(".local").join("share").join("ErgoAI_TMS_Desktop"))
}

fn store_path() -> Result<PathBuf, String> {
    let dir = secure_root()?.join("security");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("desktop_auth_store.json"))
}

fn ensure_user_dirs(user_id: &str) -> Result<(), String> {
    let root = secure_root()?.join("users").join(user_id);
    for folder in ["analyses", "exports", "media", "logs", "workspaces"] {
        fs::create_dir_all(root.join(folder)).map_err(|e| e.to_string())?;
    }
    Ok(())
}

fn load_store() -> Result<StoreRecord, String> {
    let path = store_path()?;
    if !path.exists() {
        return Ok(StoreRecord::default());
    }
    let content = fs::read_to_string(path).map_err(|e| e.to_string())?;
    serde_json::from_str(&content).map_err(|e| e.to_string())
}

fn save_store(store: &StoreRecord) -> Result<(), String> {
    let path = store_path()?;
    let serialized = serde_json::to_string_pretty(store).map_err(|e| e.to_string())?;
    fs::write(path, serialized).map_err(|e| e.to_string())
}

fn push_event(store: &mut StoreRecord, user_id: Option<&str>, event_type: &str, message: &str, metadata: Value) {
    store.security_events.insert(
        0,
        SecurityEventPayload {
            id: format!("evt-{}", Uuid::new_v4()),
            user_id: user_id.map(|value| value.to_string()),
            event_type: event_type.to_string(),
            message: message.to_string(),
            created_at: now_iso(),
            metadata,
        },
    );
    if store.security_events.len() > 200 {
        store.security_events.truncate(200);
    }
}

fn hash_secret(secret: &str) -> Result<String, String> {
    let salt = SaltString::generate(&mut OsRng);
    Argon2::default()
        .hash_password(secret.as_bytes(), &salt)
        .map(|hash| hash.to_string())
        .map_err(|e| e.to_string())
}

fn verify_secret(secret: &str, hash: &str) -> bool {
    PasswordHash::new(hash)
        .ok()
        .and_then(|parsed| Argon2::default().verify_password(secret.as_bytes(), &parsed).ok())
        .is_some()
}

fn sanitize_user(user: &UserRecord) -> UserPayload {
    UserPayload {
        id: user.id.clone(),
        username: user.username.clone(),
        email: user.email.clone(),
        first_name: user.first_name.clone(),
        last_name: user.last_name.clone(),
        avatar_path: user.avatar_path.clone(),
        role: user.role.clone(),
        created_at: user.created_at.clone(),
    }
}

fn user_preferences(store: &StoreRecord, user_id: &str) -> PreferencesRecord {
    store.preferences.get(user_id).cloned().unwrap_or_default()
}

fn session_expired(session: &SessionRecord) -> bool {
    parse_utc(&session.expires_at).map(|date| date <= Utc::now()).unwrap_or(false)
}

fn cleanup_store(store: &mut StoreRecord) {
    for session in &mut store.sessions {
        if session.status == "active" && session_expired(session) {
            session.status = "closed".to_string();
        }
    }
    if let Some(current) = &store.current_session_id {
        let still_active = store.sessions.iter().any(|session| session.id == *current && session.status == "active");
        if !still_active {
            store.current_session_id = None;
        }
    }
}

fn session_expires_at(remember_me: bool) -> String {
    let expires = if remember_me {
        Utc::now() + Duration::days(REMEMBER_ME_DURATION_DAYS)
    } else {
        Utc::now() + Duration::hours(SESSION_DURATION_HOURS)
    };
    expires.to_rfc3339()
}

fn build_bootstrap_payload(store: &StoreRecord) -> BootstrapPayload {
    let active_session = store
        .current_session_id
        .as_ref()
        .and_then(|session_id| store.sessions.iter().find(|session| session.id == *session_id && session.status == "active"))
        .and_then(|session| {
            store.users.iter().find(|user| user.id == session.user_id).map(|user| ActiveSessionPayload {
                session_id: session.id.clone(),
                locked: session.locked_at.is_some(),
                user: sanitize_user(user),
                preferences: user_preferences(store, &user.id),
                remember_me: session.remember_me,
                expires_at: session.expires_at.clone(),
                last_activity_at: session.last_activity_at.clone(),
            })
        });

    BootstrapPayload {
        has_accounts: !store.users.is_empty(),
        active_session,
        app_settings: AppSettingsPayload {
            inactivity_timeout_ms: INACTIVITY_TIMEOUT_MS,
            mode: "desktop-native".to_string(),
        },
    }
}

pub fn bootstrap() -> Result<BootstrapPayload, String> {
    let mut store = load_store()?;
    cleanup_store(&mut store);
    save_store(&store)?;
    Ok(build_bootstrap_payload(&store))
}

pub fn create_account(payload: CreateAccountRequest) -> Result<BootstrapPayload, String> {
    let mut store = load_store()?;
    cleanup_store(&mut store);
    let username = payload.username.trim();
    let email = payload.email.trim().to_lowercase();
    if username.is_empty() || email.is_empty() || payload.password.is_empty() {
        return Err("Tous les champs obligatoires doivent etre renseignes.".into());
    }
    if payload.password != payload.password_confirmation {
        return Err("La confirmation du mot de passe ne correspond pas.".into());
    }
    if store.users.iter().any(|user| user.username.eq_ignore_ascii_case(username)) {
        return Err("Ce nom d'utilisateur existe deja.".into());
    }
    if store.users.iter().any(|user| user.email.eq_ignore_ascii_case(&email)) {
        return Err("Cet email existe deja.".into());
    }

    let user_id = format!("usr-{}", Uuid::new_v4());
    let session_id = format!("sess-{}", Uuid::new_v4());
    let user = UserRecord {
        id: user_id.clone(),
        username: username.to_string(),
        email,
        first_name: payload.first_name.trim().to_string(),
        last_name: payload.last_name.trim().to_string(),
        avatar_path: String::new(),
        role: "owner".into(),
        password_hash: hash_secret(&payload.password)?,
        recovery_hash: payload.recovery_phrase.as_ref().filter(|value| !value.trim().is_empty()).map(|value| hash_secret(value.trim())).transpose()?,
        created_at: now_iso(),
        updated_at: now_iso(),
        failed_attempts: 0,
        locked_until: None,
    };
    ensure_user_dirs(&user_id)?;
    store.preferences.insert(user_id.clone(), PreferencesRecord { remember_me: payload.remember_me, ..PreferencesRecord::default() });
    store.sessions.push(SessionRecord {
        id: session_id.clone(),
        user_id: user_id.clone(),
        remember_me: payload.remember_me,
        status: "active".into(),
        created_at: now_iso(),
        expires_at: session_expires_at(payload.remember_me),
        locked_at: None,
        last_activity_at: now_iso(),
    });
    store.users.push(user);
    store.current_session_id = Some(session_id);
    push_event(&mut store, Some(&user_id), "account_created", "Compte local cree.", json!({ "username": username }));
    save_store(&store)?;
    Ok(build_bootstrap_payload(&store))
}

pub fn login(payload: LoginRequest) -> Result<BootstrapPayload, String> {
    let mut store = load_store()?;
    cleanup_store(&mut store);
    let identifier = payload.identifier.trim().to_lowercase();
    let Some(user_index) = store.users.iter().position(|user| user.username.to_lowercase() == identifier || user.email.to_lowercase() == identifier) else {
        return Err("Compte introuvable.".into());
    };

    if store.users[user_index].locked_until.as_ref().and_then(|value| parse_utc(value)).map(|date| date > Utc::now()).unwrap_or(false) {
        return Err("Compte temporairement verrouille apres plusieurs tentatives.".into());
    }
    if !verify_secret(&payload.password, &store.users[user_index].password_hash) {
        store.users[user_index].failed_attempts += 1;
        if store.users[user_index].failed_attempts >= MAX_FAILED_ATTEMPTS {
            store.users[user_index].locked_until = Some((Utc::now() + Duration::minutes(LOCK_DURATION_MINUTES)).to_rfc3339());
        }
        let user_id = store.users[user_index].id.clone();
        let failed_attempts = store.users[user_index].failed_attempts;
        push_event(&mut store, Some(&user_id), "login_failed", "Tentative de connexion echouee.", json!({ "failedAttempts": failed_attempts }));
        save_store(&store)?;
        return Err(if store.users[user_index].locked_until.is_some() { "Compte temporairement verrouille.".into() } else { "Mot de passe incorrect.".into() });
    }

    let user_id = store.users[user_index].id.clone();
    store.users[user_index].failed_attempts = 0;
    store.users[user_index].locked_until = None;
    store.users[user_index].updated_at = now_iso();
    for session in &mut store.sessions {
        if session.user_id == user_id && session.status == "active" {
            session.status = "closed".into();
        }
    }
    let session_id = format!("sess-{}", Uuid::new_v4());
    store.sessions.push(SessionRecord {
        id: session_id.clone(),
        user_id: user_id.clone(),
        remember_me: payload.remember_me,
        status: "active".into(),
        created_at: now_iso(),
        expires_at: session_expires_at(payload.remember_me),
        locked_at: None,
        last_activity_at: now_iso(),
    });
    store.preferences.entry(user_id.clone()).and_modify(|prefs| prefs.remember_me = payload.remember_me).or_insert(PreferencesRecord { remember_me: payload.remember_me, ..PreferencesRecord::default() });
    store.current_session_id = Some(session_id);
    push_event(&mut store, Some(&user_id), "login_success", "Connexion locale reussie.", json!({ "rememberMe": payload.remember_me }));
    save_store(&store)?;
    Ok(build_bootstrap_payload(&store))
}

pub fn lock_session() -> Result<BootstrapPayload, String> {
    let mut store = load_store()?;
    if let Some(current) = &store.current_session_id {
        if let Some(session_index) = store.sessions.iter().position(|session| session.id == *current && session.status == "active") {
            let user_id = store.sessions[session_index].user_id.clone();
            store.sessions[session_index].locked_at = Some(now_iso());
            push_event(&mut store, Some(&user_id), "session_locked", "Session verrouillee localement.", json!({}));
        }
    }
    save_store(&store)?;
    Ok(build_bootstrap_payload(&store))
}

pub fn unlock_session(password: String) -> Result<BootstrapPayload, String> {
    let mut store = load_store()?;
    let current = store.current_session_id.clone().ok_or_else(|| "Aucune session verrouillee disponible.".to_string())?;
    let session_index = store.sessions.iter().position(|session| session.id == current && session.status == "active").ok_or_else(|| "Aucune session active disponible.".to_string())?;
    let user_index = store.users.iter().position(|user| user.id == store.sessions[session_index].user_id).ok_or_else(|| "Utilisateur introuvable.".to_string())?;
    if !verify_secret(&password, &store.users[user_index].password_hash) {
        let user_id = store.users[user_index].id.clone();
        push_event(&mut store, Some(&user_id), "unlock_failed", "Echec de deverrouillage rapide.", json!({}));
        save_store(&store)?;
        return Err("Mot de passe incorrect.".into());
    }
    store.sessions[session_index].locked_at = None;
    store.sessions[session_index].last_activity_at = now_iso();
    let user_id = store.users[user_index].id.clone();
    push_event(&mut store, Some(&user_id), "session_unlocked", "Session deverrouillee.", json!({}));
    save_store(&store)?;
    Ok(build_bootstrap_payload(&store))
}

pub fn logout() -> Result<BootstrapPayload, String> {
    let mut store = load_store()?;
    if let Some(current) = &store.current_session_id {
        if let Some(session_index) = store.sessions.iter().position(|session| session.id == *current && session.status == "active") {
            let user_id = store.sessions[session_index].user_id.clone();
            store.sessions[session_index].status = "closed".into();
            store.sessions[session_index].locked_at = Some(now_iso());
            push_event(&mut store, Some(&user_id), "logout", "Deconnexion de la session.", json!({}));
        }
    }
    store.current_session_id = None;
    save_store(&store)?;
    Ok(build_bootstrap_payload(&store))
}

pub fn touch_activity() -> Result<BootstrapPayload, String> {
    let mut store = load_store()?;
    if let Some(current) = &store.current_session_id {
        if let Some(session) = store.sessions.iter_mut().find(|session| session.id == *current && session.status == "active") {
            session.last_activity_at = now_iso();
        }
    }
    save_store(&store)?;
    Ok(build_bootstrap_payload(&store))
}

pub fn change_password(payload: ChangePasswordRequest) -> Result<BootstrapPayload, String> {
    if payload.new_password != payload.confirm_password {
        return Err("La confirmation du nouveau mot de passe est invalide.".into());
    }
    let mut store = load_store()?;
    let current = store.current_session_id.clone().ok_or_else(|| "Aucune session active.".to_string())?;
    let user_id = store
        .sessions
        .iter()
        .find(|session| session.id == current && session.status == "active")
        .map(|session| session.user_id.clone())
        .ok_or_else(|| "Aucune session active.".to_string())?;
    let user_index = store.users.iter().position(|user| user.id == user_id).ok_or_else(|| "Utilisateur introuvable.".to_string())?;
    if !verify_secret(&payload.current_password, &store.users[user_index].password_hash) {
        return Err("Le mot de passe actuel est incorrect.".into());
    }
    store.users[user_index].password_hash = hash_secret(&payload.new_password)?;
    store.users[user_index].updated_at = now_iso();
    push_event(&mut store, Some(&user_id), "password_changed", "Mot de passe modifie localement.", json!({}));
    save_store(&store)?;
    Ok(build_bootstrap_payload(&store))
}

pub fn reset_password(payload: ResetPasswordRequest) -> Result<Value, String> {
    if payload.new_password != payload.confirm_password {
        return Err("La confirmation du mot de passe reinitialise est invalide.".into());
    }
    let mut store = load_store()?;
    let identifier = payload.identifier.trim().to_lowercase();
    let user_index = store.users.iter().position(|user| user.username.to_lowercase() == identifier || user.email.to_lowercase() == identifier).ok_or_else(|| "Compte introuvable.".to_string())?;
    let Some(recovery_hash) = store.users[user_index].recovery_hash.clone() else {
        return Err("Aucune phrase de recuperation locale n'est configuree.".into());
    };
    if !verify_secret(payload.recovery_phrase.trim(), &recovery_hash) {
        let user_id = store.users[user_index].id.clone();
        push_event(&mut store, Some(&user_id), "password_reset_failed", "Phrase de recuperation invalide.", json!({}));
        save_store(&store)?;
        return Err("Phrase de recuperation invalide.".into());
    }
    store.users[user_index].password_hash = hash_secret(&payload.new_password)?;
    store.users[user_index].failed_attempts = 0;
    store.users[user_index].locked_until = None;
    store.users[user_index].updated_at = now_iso();
    let user_id = store.users[user_index].id.clone();
    push_event(&mut store, Some(&user_id), "password_reset_success", "Mot de passe reinitialise localement.", json!({}));
    save_store(&store)?;
    Ok(json!({ "success": true }))
}

pub fn save_preferences(payload: SavePreferencesRequest) -> Result<BootstrapPayload, String> {
    let mut store = load_store()?;
    let current = store.current_session_id.clone().ok_or_else(|| "Aucune session active.".to_string())?;
    let user_id = store
        .sessions
        .iter()
        .find(|session| session.id == current && session.status == "active")
        .map(|session| session.user_id.clone())
        .ok_or_else(|| "Aucune session active.".to_string())?;
    let entry = store.preferences.entry(user_id).or_insert_with(PreferencesRecord::default);
    if let Some(value) = payload.theme { entry.theme = value; }
    if let Some(value) = payload.language { entry.language = value; }
    if let Some(value) = payload.last_route { entry.last_route = value; }
    if let Some(value) = payload.sidebar_collapsed { entry.sidebar_collapsed = value; }
    if let Some(value) = payload.auto_lock_minutes { entry.auto_lock_minutes = value.max(1); }
    if let Some(value) = payload.remember_me { entry.remember_me = value; }
    if let Some(value) = payload.last_workspace { entry.last_workspace = value; }
    save_store(&store)?;
    Ok(build_bootstrap_payload(&store))
}

pub fn update_profile(payload: UpdateProfileRequest) -> Result<BootstrapPayload, String> {
    let mut store = load_store()?;
    let current = store.current_session_id.clone().ok_or_else(|| "Aucune session active.".to_string())?;
    let user_id = store
        .sessions
        .iter()
        .find(|session| session.id == current && session.status == "active")
        .map(|session| session.user_id.clone())
        .ok_or_else(|| "Aucune session active.".to_string())?;
    let user_index = store.users.iter().position(|user| user.id == user_id).ok_or_else(|| "Utilisateur introuvable.".to_string())?;
    if let Some(value) = payload.first_name { store.users[user_index].first_name = value.trim().to_string(); }
    if let Some(value) = payload.last_name { store.users[user_index].last_name = value.trim().to_string(); }
    if let Some(value) = payload.avatar_path { store.users[user_index].avatar_path = value.trim().to_string(); }
    store.users[user_index].updated_at = now_iso();
    push_event(&mut store, Some(&user_id), "profile_updated", "Profil local mis a jour.", json!({}));
    save_store(&store)?;
    Ok(build_bootstrap_payload(&store))
}

pub fn list_security_events(limit: Option<usize>) -> Result<Vec<SecurityEventPayload>, String> {
    let store = load_store()?;
    let current_user = store
        .current_session_id
        .as_ref()
        .and_then(|session_id| store.sessions.iter().find(|session| session.id == *session_id && session.status == "active"))
        .map(|session| session.user_id.clone());
    let filtered = store
        .security_events
        .into_iter()
        .filter(|event| current_user.as_ref().map(|user_id| event.user_id.as_ref() == Some(user_id)).unwrap_or(true))
        .take(limit.unwrap_or(20))
        .collect();
    Ok(filtered)
}
