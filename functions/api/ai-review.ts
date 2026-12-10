import { gemini, json } from "./_gemini";

export const onRequestPost = async ({ request, env }: any) => {
  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) return json({ review: "Gemini API Key is missing. Please configure it in your environment." });

  try {
    const { files } = (await request.json()) as any;
    const filesToReview = (files || []).filter((f: any) => !f.isBinary).slice(0, 10);
    if (filesToReview.length === 0) return json({ review: "No text files to review." });

    let diffText = "";
    for (const f of filesToReview) {
      diffText += `\n--- File: ${f.path} (${f.status}) ---\n`;
      if (f.status === "added" || f.status === "modified") {
        diffText += `New Content (Snippet):\n${String(f.newContent).slice(0, 1500)}\n`;
      }
    }

    const prompt = `You are a Senior Software Engineer conducting a code review. Review the following changes and provide a concise summary, pointing out any potential bugs, security issues, or improvements. Use Markdown formatting. Keep it helpful and concise.\n\nChanges:\n${diffText}`;
    return json({ review: await gemini(apiKey, prompt) });
  } catch (err) {
    console.error("Gemini review error:", err);
    return json({ review: "Failed to generate AI review. Please try again later." }, 500);
  }
};
