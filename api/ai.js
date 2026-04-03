export default async function handler(req, res) {
  const { prompt } = req.body;

  const fullPrompt = `
Generate a Public Forum debate evidence card EXACTLY like a real card.

FORMAT:
1. Large bold tag (full sentence claim)
2. Citation: Author, *Title*, Source, (Full Date)
3. Include a clickable link
4. Paragraph evidence
5. Highlight key lines clearly

TOPIC:
${prompt}
`;

  // 🔥 TRY GEMINI FIRST
  try {
    const gemini = await fetch(
      "https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=" + process.env.GEMINI_KEY,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: fullPrompt }] }]
        })
      }
    );

    const data = await gemini.json();

    if (data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      return res.status(200).json({
        output: data.candidates[0].content.parts[0].text,
        source: "gemini"
      });
    }
  } catch (e) {
    console.log("Gemini failed");
  }

  // ⚡ FALLBACK TO GROQ
  try {
    const groq = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama3-70b-8192",
        messages: [{ role: "user", content: fullPrompt }]
      })
    });

    const data = await groq.json();

    return res.status(200).json({
      output: data.choices[0].message.content,
      source: "groq"
    });

  } catch (e) {
    return res.status(500).json({ error: "AI failed completely" });
  }
}
