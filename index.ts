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
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/01_Opening/11_last_frame.png"
  );
  const endImageUrl = encodeURI(
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/01_Opening/12_underwater_propose_v2.png"
  );

  const result = await higgsfield.subscribe(
    "alibaba/happy-wan/image-to-video",
    {
      input: {
        image_url: imageUrl,
        end_image_url: endImageUrl,
        prompt:
          '3D Pixar-style underwater animation. Starting with the orange-striped tropical fish swimming close across the foreground, the school of fish finishes gliding smoothly past to the right and clears away. As the fish clear, Sejin\'s excited, tender smiling eyes appear first, and then the camera gently pulls back to reveal the full two-shot: Sejin in the black cat-ear diving hood holding up the "Will you Marry me?" banner toward Hyeeun. Hyeeun brings both hands to her chest, her eyes widening with joyful surprise and emotion, keeping her scuba regulator gently in her mouth as air bubbles rise around them. Shimmering golden-blue sunlight rays pierce the water above, and a sea turtle swims peacefully in the background. Magical and romantic atmosphere, cinematic underwater lighting.',
        duration: 7,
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
