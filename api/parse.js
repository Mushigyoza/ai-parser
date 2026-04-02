export default async function handler(req, res) {
  try {
    const { text, type } = req.body;

    const prompt =
      type === "question"
        ? `
請將以下考題整理為JSON：
[
 { "question_number": "1", "question_text": "..." }
]
內容：
${text}
`
        : `
請將以下答案整理為JSON：
[
 { "question_number": "1", "answer_text": "A" }
]
內容：
${text}
`;

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-5-mini",
        input: prompt
      })
    });

    const data = await response.json();

    let result;
    try {
      result = JSON.parse(data.output[0].content[0].text);
    } catch {
      return res.status(500).json({ error: "JSON parse failed" });
    }

    res.status(200).json(result);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}