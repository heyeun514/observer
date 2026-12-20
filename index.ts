import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { config, higgsfield } from "@higgsfield/client/v2";

dotenv.config({ path: ".env.local" });

const credentials = process.env.HF_CREDENTIALS;
if (!credentials || credentials === "your-key-id:your-key-secret") {
  console.error(
    "Missing HF_CREDENTIALS in .env.local. Please set it in key-id:key-secret format."
  );
  process.exit(1);
}

config({ credentials });

async function main() {
  const imagePath = path.resolve("images/01_sejin_open.png");
  const imageBase64 = fs.readFileSync(imagePath).toString("base64");
  const imageUrl = `data:image/png;base64,${imageBase64}`;

  const result = await higgsfield.subscribe(
    "bytedance/seedance-2.5/image-to-video",
    {
      input: {
        image_url: imageUrl,
        prompt:
          "The 3D animated man in the tuxedo parts the red velvet curtain, steps forward onto the wooden stage, and stops to bow his head politely in a warm greeting while keeping a friendly smile. After he raises his head, the camera performs a smooth dolly-in toward his face, ending in a close-up shot. The red velvet curtain sways gently behind him under warm backstage spotlights. Fluid 3D character animation, cinematic lighting.",
        duration: 5,
        resolution: "720p",
      },
      withPolling: true,
    }
  );

  if (result.status === "completed") {
    const videoUrl = result.video?.url;
    if (!videoUrl) {
      console.error("Generation completed, but no video URL was returned.");
      process.exit(1);
    }
    console.log("Generated video URL:", videoUrl);
    return;
  }

  console.error(`Request did not complete successfully (status: ${result.status}).`);
  process.exit(1);
}

main().catch((err) => {
  console.error("Error running Higgsfield generation:", err?.message ?? err);
  process.exit(1);
});
