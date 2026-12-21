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
  const imageUrl =
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/03_last_frame.png";
  const endImageUrl =
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/04_two_shot.png.png";

  const result = await higgsfield.subscribe(
    "alibaba/wan-3.0/image-to-video",
    {
      input: {
        image_url: imageUrl,
        end_image_url: endImageUrl,
        prompt:
          "The camera smoothly zooms out from the woman's face to reveal a wide full-body shot of both the 3D animated man in the tuxedo and the woman standing side by side on the wooden stage, smiling brightly and speaking to the audience. As they smile together, the camera gently cranes upward toward the warm stage lights. Fluid 3D character animation, cinematic lighting.",
        duration: 5,
        resolution: "720p",
        aspect_ratio: "adaptive",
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
