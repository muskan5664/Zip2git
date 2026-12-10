import { gemini, json } from "./_gemini";

export const onRequestPost = async ({ request, env }: any) => {
  const { zipName, summary, files } = (await request.json().catch(() => ({}))) as any;
  const apiKey = env.GEMINI_API_KEY;

  if (!apiKey) {
    const title = `feat: sync code changes from ${zipName || "ZIP file"}`;
    const desc = `\n\n- Updated ${summary?.modified || 0} existing file(s)\n- Added ${summary?.added || 0} new file(s)`;
    return json({ commitMsg: `${title}${desc}` });
  }

  try {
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

    const text = await gemini(apiKey, prompt);
    return json({ commitMsg: text || `feat: import update from ${zipName || "ZIP"}` });
  } catch (err) {
    console.error("Gemini commit message error:", err);
    return json({ commitMsg: `feat: sync updates from ${zipName || "ZIP archive"}` });
  }
};
