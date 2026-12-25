import SocialImage, { socialSize } from "@/components/SocialImage";

export const alt = "Aayush Singh. I build web apps and AI tools. Beside it, a fan of engraved project cards led by FlowForge.";
export const size = socialSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return SocialImage({
    introduce: true,
    tagline: "I build web apps and AI tools.",
    cards: ["flowforge", "annsetu", "handover"],
  });
}
