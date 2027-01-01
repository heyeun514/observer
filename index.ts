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

async function generateClip(
  label: string,
  filename: string,
  prompt: string,
  duration: number
) {
  const imageUrl = encodeURI(
    `https://raw.githubusercontent.com/heyeun514/observer/main/images/01_Opening/${filename}`
  );

  console.log(`[${label}] Starting generation (${duration}s, 720p, 16:9)...`);
  const result = await higgsfield.subscribe(
    "alibaba/happy-wan/image-to-video",
    {
      input: {
        image_url: imageUrl,
        prompt,
        duration,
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
      throw new Error(`[${label}] Completed, but no video URL was returned.`);
    }
    console.log(`[${label}] Generated video URL: ${videoUrl}`);
    return videoUrl;
  }

  throw new Error(
    `[${label}] Request did not complete successfully: ${JSON.stringify(result, null, 2)}`
  );
}

async function main() {
  const clips = [
    {
      label: "Clip 14",
      filename: "14_underwater_heart_v2.png",
      duration: 5,
      prompt:
        "3D Pixar-style underwater animation, medium wide shot continuing seamlessly from a necklace proposal. Beneath shimmering golden sunlight rays filtering down from the ocean surface, the female diver on the left joyfully holds her arms overhead in a big heart shape, gently bouncing and kicking her fins lightly with a bright, happy smile as she looks at her partner. The male diver on the right, holding the open beige velvet jewelry box with the sparkling heart necklace, beams with pure happiness, nodding enthusiastically and gently lifting the box toward her in delighted celebration. Rising streams of clear bubbles, colorful yellow and orange tropical fish swimming peacefully across both sides, the sea turtle gliding slowly in the blue distance, and soft coral swaying below. Smooth, gentle floating camera movement with a very subtle slow dolly-in, warm cinematic underwater lighting, joyful and romantic atmosphere.",
    },
    {
      label: "Clip 15",
      filename: "15_underwater_buddy_v2.png",
      duration: 6,
      prompt:
        "3D Pixar-style underwater animation, serene rear-view wide shot. Two scuba divers in matching black wetsuits with cat-ear hoods and silver tanks hold hands tightly and swim gracefully upward together toward the glowing golden sunlit ocean surface. Their fins move in slow, relaxed, synchronized kicks as they gently ascend into the bright rays of light. Twin shimmering streams of underwater bubbles float steadily upward on both sides, while small tropical fish drift peacefully past dark coral silhouettes framing the edges. Smooth, slow upward tilt and gentle tracking camera following their unhurried ascent, luminous sunbeams piercing the water, peaceful, heartwarming, and uplifting ending atmosphere.",
    },
  ];

  const results = await Promise.allSettled(
    clips.map((c) => generateClip(c.label, c.filename, c.prompt, c.duration))
  );

  let hasError = false;
  results.forEach((res, idx) => {
    const label = clips[idx].label;
    if (res.status === "rejected") {
      hasError = true;
      console.error(`[${label}] Error:`, res.reason?.message ?? res.reason);
    }
  });

  if (hasError) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Error running Higgsfield generation:", err?.message ?? err);
  process.exit(1);
});
