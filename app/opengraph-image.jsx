import SocialImage, { socialSize } from "@/components/SocialImage";

export const alt = "Aayush Singh. I build tools for the person who has to make the call. Beside it, a fan of engraved project cards led by FlowForge.";
export const size = socialSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return SocialImage({
    introduce: true,
    question: "I build tools for the person who has to make the call.",
    cards: ["flowforge", "annsetu", "handover"],
  });
}
