import SocialImage, { socialSize } from "@/components/SocialImage";

export const alt = "Aayush Singh, software developer";
export const size = socialSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return SocialImage({
    label: "aayushbuilds.",
    title: "Aayush Singh.",
    description: "Software developer building thoughtful digital products.",
  });
}
