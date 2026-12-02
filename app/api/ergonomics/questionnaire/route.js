 
// app/api/ergonomics/questionnaire/route.js

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

export const runtime = "nodejs";

const STORAGE_DIR = join(process.cwd(), "data", "ergonomics-questionnaires");

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function validatePayload(payload) {
  const errors = [];

  if (!isPlainObject(payload)) {
    return ["Payload JSON invalide."];
  }

  const requiredOperatorFields = [
    "firstName",
    "lastName",
    "age",
    "matricule",
    "station",
    "workshop",
    "task",
    "date",
  ];

  if (!isPlainObject(payload.operatorInfo)) {
    errors.push("operatorInfo est obligatoire.");
  } else {
    requiredOperatorFields.forEach((field) => {
      if (!String(payload.operatorInfo[field] ?? "").trim()) {
        errors.push(`operatorInfo.${field} est obligatoire.`);
      }
    });
  }

  if (!["fr", "ar", "en", "eng", "tn"].includes(payload.language)) {
    errors.push("language doit être fr, ar, en/eng ou tn.");
  }

  if (!String(payload.questionnaireType ?? "").trim()) {
    errors.push("questionnaireType est obligatoire.");
  }

  if (!isPlainObject(payload.answers)) {
    errors.push("answers est obligatoire.");
  }

  const answeredCount = Number(payload.answeredCount ?? 0);
  const totalQuestions = Number(payload.totalQuestions ?? 0);

  if (!Number.isFinite(answeredCount) || answeredCount <= 0) {
    errors.push("answeredCount doit être supérieur à 0.");
  }

  if (!Number.isFinite(totalQuestions) || totalQuestions <= 0) {
    errors.push("totalQuestions doit être supérieur à 0.");
  }

  if (Number.isFinite(answeredCount) && Number.isFinite(totalQuestions) && answeredCount !== totalQuestions) {
    errors.push("Toutes les questions doivent être répondues avant l'envoi API.");
  }

  return errors;
}

function safeFilePart(value) {
  return String(value || "unknown")
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export async function POST(request) {
  try {
    const payload = await request.json();
    const errors = validatePayload(payload);

    if (errors.length > 0) {
      return Response.json(
        {
          ok: false,
          error: "Validation failed",
          errors,
        },
        { status: 400 }
      );
    }

    await mkdir(STORAGE_DIR, { recursive: true });

    const createdAt = new Date().toISOString();
    const id = `ergo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const matricule = safeFilePart(payload.operatorInfo?.matricule);
    const filename = `${createdAt.slice(0, 10)}-${matricule}-${id}.json`;

    const record = {
      id,
      createdAt,
      payload,
    };

    await writeFile(
      join(STORAGE_DIR, filename),
      JSON.stringify(record, null, 2),
      "utf8"
    );

    return Response.json(
      {
        ok: true,
        id,
        filename,
        message: "Questionnaire ergonomique enregistré.",
      },
      { status: 201 }
    );
  } catch (error) {
    return Response.json(
      {
        ok: false,
        error: "Server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return Response.json({
    ok: true,
    endpoint: "/api/ergonomics/questionnaire",
    methods: ["POST"],
    requiredLanguageValues: ["fr", "ar", "en", "tn"],
  });
}
