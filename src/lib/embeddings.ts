const MODEL = "text-embedding-3-small";

/**
 * Returns an embedding vector for `text`, or null if OPENAI_API_KEY isn't
 * set or the call fails. Callers should treat null as "skip semantic
 * search for this entry" rather than an error.
 */
export async function embed(text: string): Promise<number[] | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || !text.trim()) return null;

  try {
    const res = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: MODEL, input: text }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const vector = data?.data?.[0]?.embedding;
    return Array.isArray(vector) ? vector : null;
  } catch {
    return null;
  }
}

export function vectorToSql(vector: number[]): string {
  return `vector32('[${vector.join(",")}]')`;
}
