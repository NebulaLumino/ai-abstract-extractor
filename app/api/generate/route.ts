import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: "https://api.deepseek.com/v1",
  });

  try {
    const { paperTitle, paperText } = await req.json();

    if (!paperText) {
      return NextResponse.json({ error: "Paper text is required" }, { status: 400 });
    }

    const prompt = `You are an expert scientific editor and information extraction specialist. Given a scientific paper, extract a structured abstract and recommend MeSH-style keywords.

PAPER TITLE: ${paperTitle || "Untitled"}
PAPER TEXT:
${paperText}

Please provide:
1. **Structured Abstract** with these sections (each 2–4 sentences):
   - **Background**: Context and gap in knowledge
   - **Objectives/Aims**: Specific research goals
   - **Methods**: Study design, participants, techniques
   - **Results**: Key findings with quantitative detail where available
   - **Conclusions**: Interpretation and implications

2. **Keywords** (8–15 terms): MeSH-indexed and domain-specific, separated by commas. Include both specific (e.g., "CRISPR-Cas9") and broad (e.g., "gene editing") terms.

3. **Novelty Statement** (1–2 sentences): What new knowledge does this paper contribute?

Format as clean markdown. Use precise scientific language.`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "You are a scientific writing expert specializing in structured abstract generation and metadata indexing for peer-reviewed literature." },
        { role: "user", content: prompt },
      ],
      temperature: 0.2,
      max_tokens: 1800,
    });

    const result = completion.choices[0]?.message?.content || "No response generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Failed to extract abstract and keywords. Please try again." },
      { status: 500 }
    );
  }
}