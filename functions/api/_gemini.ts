export async function gemini(apiKey: string, prompt: string): Promise<string> {
  const r = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    }
  );
  if (!r.ok) throw new Error(`Gemini ${r.status}`);
  const data: any = await r.json();
  return (data?.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || "").join("").trim();
}

export const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });
