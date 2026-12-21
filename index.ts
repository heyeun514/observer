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
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/09_last_frame.png"
  );
  const endImageUrl = encodeURI(
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/10_설산_라면.png"
  );

  const result = await higgsfield.subscribe(
    "alibaba/wan-3.0/image-to-video",
    {
      input: {
        image_url: imageUrl,
        end_image_url: endImageUrl,
        prompt:
          "3D Pixar-style animation. Starting from the snowy mountain stair climb, a gentle swirl of white snowflakes sweeps across the frame from left to right, seamlessly transitioning the scene to the snowy mountain summit bench. As the snow clears, the woman in the pink puffer jacket gently blows on her steaming cup noodles, then looks at the man and both laugh joyfully together. Warm white steam rises from both noodle cups. Smooth dolly-in camera movement, cinematic winter sunlight.",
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
