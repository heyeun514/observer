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
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/01_Opening/08_02_last_frame.png"
  );
  const endImageUrl = encodeURI(
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/01_Opening/08_03프리다이빙 연습_03.png"
  );

  const result = await higgsfield.subscribe(
    "alibaba/happy-wan/image-to-video",
    {
      input: {
        image_url: imageUrl,
        end_image_url: endImageUrl,
        prompt:
          "3D Pixar-style animation at the indoor freediving pool surface. Starting from the wide two-shot of both freedivers holding the orange buoy, the camera smoothly pushes in and shifts focus onto Hyeeun in an over-the-shoulder close-up past Sejin. As she lowers her hand to rest on the buoy, Hyeeun looks warmly at Sejin with a calm, gentle smile and understated expression, speaking a brief, sweet line with very subtle, natural lip movement as if softly asking how she did. Gentle water ripples shimmer around them, cinematic lighting.",
        duration: 4,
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

  console.error("Request did not complete successfully:", JSON.stringify(result, null, 2));
  process.exit(1);
}

main().catch((err) => {
  console.error("Error running Higgsfield generation:", err?.message ?? err);
  process.exit(1);
});
