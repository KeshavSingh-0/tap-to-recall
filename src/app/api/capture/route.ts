import { NextRequest, NextResponse } from "next/server";
import { db, ensureSchema } from "@/lib/db";
import { embed, vectorToSql } from "@/lib/embeddings";

type CapturePayload = {
  name?: unknown;
  anchor?: unknown;
  timestamp?: unknown;
};

export async function POST(req: NextRequest) {
  let body: CapturePayload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const anchor = typeof body.anchor === "string" ? body.anchor.trim() : "";
  const timestamp =
    typeof body.timestamp === "string" ? body.timestamp : new Date().toISOString();

  if (!name) {
    return NextResponse.json({ error: "name is required." }, { status: 400 });
  }

  const webhookUrl = process.env.CAPTURE_WEBHOOK_URL;
  let forwarded = false;

  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, anchor, timestamp }),
      });
      forwarded = true;
    } catch {
      // Forwarding failed (bad URL, webhook down, etc.) — fail gracefully.
      // The person still gets sent to WhatsApp either way.
    }
  }

  // Best-effort: store the contact with an embedding for later semantic
  // recall. Skipped silently if Turso/OpenAI env vars aren't configured.
  let stored = false;
  try {
    await ensureSchema();
    const vector = await embed(`${name} ${anchor}`.trim());
    if (vector) {
      await db.execute({
        sql: `INSERT INTO contacts (name, anchor, timestamp, embedding) VALUES (?, ?, ?, ${vectorToSql(
          vector
        )})`,
        args: [name, anchor, timestamp],
      });
    } else {
      await db.execute({
        sql: `INSERT INTO contacts (name, anchor, timestamp) VALUES (?, ?, ?)`,
        args: [name, anchor, timestamp],
      });
    }
    stored = true;
  } catch {
    // Storage is best-effort too; never block the WhatsApp handoff on it.
  }

  return NextResponse.json({ ok: true, forwarded, stored });
}
