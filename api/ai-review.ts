import { GoogleGenAI } from "@google/genai";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.json({ review: "Gemini API Key is missing. Please configure it in your environment." });
  }

  try {
    const { files } = req.body || {};
    const filesToReview = (files || []).filter((f: any) => !f.isBinary).slice(0, 10);
    if (filesToReview.length === 0) return res.json({ review: "No text files to review." });

    let diffText = "";
    for (const f of filesToReview) {
      diffText += `\n--- File: ${f.path} (${f.status}) ---\n`;
      if (f.status === "added" || f.status === "modified") {
        diffText += `New Content (Snippet):\n${String(f.newContent).slice(0, 1500)}\n`;
      }
    }

    const prompt = `You are a Senior Software Engineer conducting a code review. Review the following changes and provide a concise summary, pointing out any potential bugs, security issues, or improvements. Use Markdown formatting. Keep it helpful and concise.\n\nChanges:\n${diffText}`;
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt });
    return res.json({ review: response.text });
  } catch (err) {
    console.error("Gemini review error:", err);
    return res.status(500).json({ review: "Failed to generate AI review. Please try again later." });
  }
}
