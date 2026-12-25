import SocialImage, { socialSize } from "@/components/SocialImage";

export const alt = "Evidence, by Aayush Singh. Every claim here comes with its source. Beside it, the engraved card for Handover.";
export const size = socialSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return SocialImage({ question: "Every claim here comes with its source.", cards: ["handover"] });
}
