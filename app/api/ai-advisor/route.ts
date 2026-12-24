import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { studentProfile, preferences } = await req.json();

    const systemPrompt = `You are an expert Indian engineering college admission advisor. 
    Analyze the student's academic profile and preferences, retrieve matching criteria, 
    and return a structured JSON list of top 3 recommended colleges with reasoning.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
{
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${systemPrompt}\n\nStudent Profile: ${studentProfile}\nPreferences: ${preferences}`,
                },
              ],
            },
          ],
          generationConfig: { responseMimeType: "application/json" },
        }),
      }
    );

    const data = await response.json();
    const recommendation = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

    return NextResponse.json({ recommendations: JSON.parse(recommendation) });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate college recommendations" },
      { status: 500 }
    );
  }
}
