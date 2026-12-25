import { NextRequest, NextResponse } from "next/server";
import { db, ensureSchema } from "@/lib/db";
import { embed, vectorToSql } from "@/lib/embeddings";

/**
 * GET /api/recall?q=robotics+founder&token=...
 *
 * Semantic search over captured contacts. Protected by RECALL_TOKEN since
 * this lives on a public subdomain — set it in your env and pass it as
 * ?token= or an `Authorization: Bearer <token>` header.
 */
export async function GET(req: NextRequest) {
  const requiredToken = process.env.RECALL_TOKEN;
  if (requiredToken) {
    const header = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    const provided = req.nextUrl.searchParams.get("token") ?? header;
    if (provided !== requiredToken) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
  }

  const query = req.nextUrl.searchParams.get("q")?.trim();
  if (!query) {
    return NextResponse.json({ error: "Pass a search query as ?q=" }, { status: 400 });
  }

  const vector = await embed(query);
  if (!vector) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY isn't configured, so semantic search is unavailable." },
      { status: 503 }
    );
  }

  const limit = Math.min(Number(req.nextUrl.searchParams.get("limit")) || 10, 50);

  try {
    await ensureSchema();
    const result = await db.execute(
      `SELECT c.name, c.anchor, c.timestamp,
              vector_distance_cos(c.embedding, ${vectorToSql(vector)}) AS distance
         FROM vector_top_k('contacts_embedding_idx', ${vectorToSql(vector)}, ${limit}) AS v
         JOIN contacts AS c ON c.rowid = v.id
         ORDER BY distance ASC`
    );
    return NextResponse.json({ matches: result.rows });
  } catch (err) {
    return NextResponse.json(
      { error: "Search failed. Is TURSO_DATABASE_URL configured?", detail: String(err) },
      { status: 500 }
    );
  }
}
