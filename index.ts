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
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/01_Opening/10_jeju_ramen_v3.png"
  );

  const result = await higgsfield.subscribe(
    "alibaba/happy-wan/image-to-video",
    {
      input: {
        image_url: imageUrl,
        prompt:
          "3D Pixar-style animation on a snowy Jeju mountain summit bench. Sitting side by side next to a thermos, Hyeeun in the light beige puffer jacket gently blows on the steaming noodles lifted with her chopsticks, then glances warmly at Sejin. Sejin in the tan puffer jacket lifts his steaming noodles and looks back at her, and the two share a natural, relaxed smile and a soft, genuine chuckle together. Warm white steam rises steadily from both cups into the crisp winter air as gentle snowflakes drift across the sunlit snowy peaks behind them. Smooth gentle dolly-in camera movement focusing on their cozy, happy expressions, cinematic winter lighting.",
        duration: 5,
        resolution: "720p",
        aspect_ratio: "16:9",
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
