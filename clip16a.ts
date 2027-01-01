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
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/01_Opening/16_1pregnancy_news_v1.png"
  );
  const endImageUrl = encodeURI(
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/01_Opening/16_2_sofa_eye_contact_v2.png"
  );

  const result = await higgsfield.subscribe(
    "alibaba/wan-3.0/image-to-video",
    {
      input: {
        image_url: imageUrl,
        end_image_url: endImageUrl,
        prompt:
          "Slow dolly-in close-up, warm morning sunlight. The couple on the sofa looks down at the pregnancy test, then gently turns their heads to look into each other's eyes and leans their foreheads together with soft, emotional smiles, transitioning smoothly into the final frame.",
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
