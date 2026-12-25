import SocialImage, { socialSize } from "@/components/SocialImage";

export const alt = "Aayush Singh’s résumé. Beside it, a fan of engraved project cards led by FlowForge.";
export const size = socialSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return SocialImage({ introduce: true, question: "Résumé", cards: ["flowforge", "annsetu", "handover"] });
}
