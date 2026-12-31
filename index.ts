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
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/01_Opening/08_01프리다이빙 연습_01.png"
  );
  const endImageUrl = encodeURI(
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/01_Opening/08_02프리다이빙 연습_02_.png"
  );

  const result = await higgsfield.subscribe(
    "alibaba/happy-wan/image-to-video",
    {
      input: {
        image_url: imageUrl,
        end_image_url: endImageUrl,
        prompt:
          "3D Pixar-style animation. Starting underwater in the clear blue freediving pool, the two freedivers swim smoothly upward beside the vertical rope toward the orange buoy at the surface. As they break through the shimmering water surface, they hold onto the orange buoy together while the woman raises her right hand to give a cheerful OK sign, and the man smiles and nods gently in response. Gentle water splashes, rising air bubbles, and bright sunlight streaming through the pool windows. Smooth upward camera motion following them to the surface, cinematic lighting.",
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
