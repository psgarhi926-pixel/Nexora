
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Only POST requests are allowed."
    });
  }

  try {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;

    if (!accountId || !apiToken) {
      return res.status(500).json({
        error: "Cloudflare API credentials are missing in Vercel."
      });
    }

    const { prompt } = req.body || {};

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        error: "Please enter an image prompt."
      });
    }

    if (prompt.length > 2048) {
      return res.status(400).json({
        error: "Prompt must be 2048 characters or less."
      });
    }

    const endpoint =
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prompt: prompt.trim(),
        steps: 4
      })
    });

    const contentType = response.headers.get("content-type") || "";

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Cloudflare error:", errorText);

      return res.status(response.status).json({
        error: "Cloudflare image generation failed.",
        details: errorText.slice(0, 1000)
      });
    }

    let imageBuffer;

    if (contentType.includes("application/json")) {
      const data = await response.json();

      if (data.success === false) {
        return res.status(502).json({
          error: data.errors?.[0]?.message || "Image generation failed."
        });
      }

      const imageBase64 = data.result?.image || data.result;

      if (typeof imageBase64 !== "string") {
        throw new Error("Cloudflare did not return a valid image.");
      }

      imageBuffer = Buffer.from(imageBase64, "base64");
    } else {
      imageBuffer = Buffer.from(await response.arrayBuffer());
    }

    if (!imageBuffer.length) {
      throw new Error("Generated image is empty.");
    }

    return res.status(200).json({
      success: true,
      image: `data:image/png;base64,${imageBuffer.toString("base64")}`
    });

  } catch (error) {
    console.error("Image API error:", error);

    return res.status(500).json({
      error: error.message || "Something went wrong."
    });
  }
}
