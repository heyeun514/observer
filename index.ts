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
    "https://raw.githubusercontent.com/heyeun514/observer/main/images/01_Opening/11_scuba_diving_v1.png"
  );

  const result = await higgsfield.subscribe(
    "alibaba/happy-wan/image-to-video",
    {
      input: {
        image_url: imageUrl,
        prompt:
          "3D Pixar-style underwater animation in a sunlit coral reef ocean. Hovering weightlessly face to face in black cat-ear diving hoods, the couple gently kicks their fins and floats naturally with the underwater current, keeping their scuba regulators comfortably held in their mouths as they exchange gentle, natural smiles with warm, crinkling eyes and rosy cheeks. A sea turtle glides peacefully across the background while colorful yellow and orange tropical fish swim around the swaying coral reefs in the foreground. Streams of shimmering air bubbles rise continuously from their scuba gear toward the golden-blue sunlight rays piercing the rippling surface above. Toward the end, Sejin looks at Hyeeun with an excited, tender smile as a gentle group of tropical fish drifts across the foreground, creating a natural transition into the proposal scene. Smooth subtle arc camera movement with a gentle dolly-in, rich 3D parallax, magical and romantic atmosphere, cinematic underwater lighting.",
        duration: 6,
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
