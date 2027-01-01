import dotenv from "dotenv";
import { config, higgsfield } from "@higgsfield/client/v2";

dotenv.config({ path: ".env.local" });

const credentials = process.env.HF_CREDENTIALS;
if (!credentials || credentials === "your-key-id:your-key-secret") {
  console.error("Missing HF_CREDENTIALS in .env.local.");
  process.exit(1);
}

config({ credentials });

async function main() {
  const imageUrl = encodeURI(
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/01_Opening/16_5_stage_reunion_v1.png"
  );
  const endImageUrl = encodeURI(
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/01_Opening/17_wedding_stage_gender_reveal_v3.png"
  );

  const result = await higgsfield.subscribe(
    "alibaba/wan-3.0/image-to-video",
    {
      input: {
        image_url: imageUrl,
        end_image_url: endImageUrl,
        prompt:
          "Smooth dolly-out camera movement, warm stage spotlights. Starting from their foreheads pressed together, the bride and groom gently pull apart and turn to face forward with bright smiles as the camera pulls back to reveal the final frame. The pink, blue, and question-mark balloons bob softly in the air.",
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

  console.error("Request did not complete successfully:", JSON.stringify(result, null, 2));
  process.exit(1);
}

main().catch((err) => {
  console.error("Error running Higgsfield generation:", err?.message ?? err);
  process.exit(1);
});
