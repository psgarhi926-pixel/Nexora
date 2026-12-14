export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Groq API key is not configured."
      });
    }

    const { prompt } = req.body || {};

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        error: "Please enter a video prompt."
      });
    }

    const systemPrompt = `
You are NEXORA 3D Scene Director.

Convert the user's video prompt into a JSON scene specification
for a procedural Three.js rendering engine.

Return ONLY valid JSON. No markdown.

Use this exact structure:

{
  "title": "Short scene title",
  "environment": "city",
  "timeOfDay": "sunset",
  "weather": "clear",
  "camera": {
    "angle": "cinematic",
    "movement": "follow",
    "distance": 12
  },
  "lighting": {
    "mood": "cinematic",
    "intensity": 2
  },
  "objects": [
    {
      "type": "dragon",
      "name": "Main dragon",
      "position": [0, 3, 0],
      "scale": [2, 2, 2],
      "color": "#252525",
      "material": "scaly",
      "details": ["large wings", "horns", "glowing eyes"],
      "animation": "fly"
    }
  ],
  "atmosphere": {
    "fog": true,
    "clouds": true,
    "particles": false
  },
  "duration": 10,
  "caption": ""
}

Rules:
- Use only JSON.
- Create a detailed scene based on the user's prompt.
- Choose suitable objects, colors, environment and lighting.
- Use coordinates and scales as numbers.
- Keep duration between 5 and 20 seconds.
- Do not include executable JavaScript.
- Do not invent unsupported AI-generated assets.
- Objects must use descriptive types and animations.
`;

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt }
          ],
          temperature: 0.4,
          max_completion_tokens: 1800,
          response_format: { type: "json_object" }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "Scene generation failed."
      });
    }

    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("Groq returned an empty scene.");
    }

    const scene = JSON.parse(content);

    return res.status(200).json({
      success: true,
      scene
    });

  } catch (error) {
    console.error("NEXORA SCENE ERROR:", error);

    return res.status(500).json({
      error: error.message || "Could not create the 3D scene."
    });
  }
}
