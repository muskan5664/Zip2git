import { GoogleGenAI } from "@google/genai";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { zipName, summary, files } = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    const title = `feat: sync code changes from ${zipName || "ZIP file"}`;
    const desc = `\n\n- Updated ${summary?.modified || 0} existing file(s)\n- Added ${summary?.added || 0} new file(s)`;
    return res.json({ commitMsg: `${title}${desc}` });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const filesPreview = (files || [])
      .slice(0, 15)
      .map((f: { status: string; path: string }) => `- [${f.status.toUpperCase()}] ${f.path}`)
      .join("\n");

    const prompt = `You are a Git commit message generator. Based on the following summary of changes extracted from a ZIP archive, write a clean conventional commit message.

ZIP Name: ${zipName || "archive.zip"}
Summary: ${summary?.added || 0} files added, ${summary?.modified || 0} files modified.

Changed files sample:
${filesPreview}

Instructions:
1. Provide a clear conventional commit title (e.g. feat: ..., fix: ..., refactor: ..., chore: ...).
2. Followed by 2-3 short bullet points summarizing what was added/updated.
3. Keep the title under 70 characters.
4. Output ONLY the raw commit message text, no markdown backticks or commentary.`;

    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt });
    return res.json({ commitMsg: response.text?.trim() || `feat: import update from ${zipName || "ZIP"}` });
  } catch (err) {
    console.error("Gemini commit message error:", err);
    return res.json({ commitMsg: `feat: sync updates from ${zipName || "ZIP archive"}` });
  }
}
