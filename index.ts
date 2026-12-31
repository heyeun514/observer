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
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/09_jeju_hiking_v3.png"
  );

  const result = await higgsfield.subscribe(
    "alibaba/happy-wan/image-to-video",
    {
      input: {
        image_url: imageUrl,
        prompt:
          "3D Pixar-style animation on a snowy Jeju mountain wooden stair trail. Sejin in the tan puffer jacket turns forward with a bright, encouraging smile and steps energetically up the snowy wooden stairs, while Hyeeun in the light beige puffer jacket with long brown hair flowing gently in the breeze climbs steadily up behind him, smiling warmly with rosy cheeks. Both keep their hands free as they hike up together. Soft white breath vapor puffs in the cold air and gentle snowflakes drift across the sunlit sky. Smooth drone-like crane-up and dolly-out camera movement, rising higher while pulling back to reveal the vast snowy mountain valley and pine forests. Cinematic winter lighting.",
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
