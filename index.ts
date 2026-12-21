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
  const imageUrl = encodeURI(
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/07_다음약속.png"
  );

  const result = await higgsfield.subscribe(
    "alibaba/wan-3.0/image-to-video",
    {
      input: {
        image_url: imageUrl,
        prompt:
          "3D Pixar-style animation at an indoor freediving pool deck. The woman with towels around her neck gestures warmly with her left hand as if asking a question, smiling brightly at the man. The man smiles back warmly and nods gently in agreement. Soft sunlight streams through the tall windows, and the pool water shimmers in the background. Smooth subtle arc camera movement orbiting gently from left to right around the two characters, cinematic lighting.",
        duration: 5,
        resolution: "720p",
        aspect_ratio: "adaptive",
        generate_audio: false,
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
