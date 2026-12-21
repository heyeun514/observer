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
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/01_last_frame.png";
  const endImageUrl =
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/02_peek.png";

  const result = await higgsfield.subscribe(
    "alibaba/wan-3.0/image-to-video",
    {
      input: {
        image_url: imageUrl,
        end_image_url: endImageUrl,
        prompt:
          "The camera smoothly pulls back in a gentle zoom-out while the 3D animated man in the tuxedo steps slightly to the right side of the wooden stage, gesturing welcomingly. From behind the parted red velvet curtain on the left, the 3D animated woman playfully peeks out, widens her bright smile, and starts stepping forward onto the stage. The heavy red velvet curtain sways naturally under warm backstage spotlights. Fluid 3D character animation, cinematic lighting.",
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
