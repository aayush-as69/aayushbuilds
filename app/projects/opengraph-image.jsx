import SocialImage, { socialSize } from "@/components/SocialImage";
import { projects } from "@/data/projects";

export const alt = "Projects by Aayush Singh. Beside it, a fan of engraved project cards led by AnnSetu.";
export const size = socialSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return SocialImage({ tagline: `${projects.length} projects, and five you can try right here.`, cards: ["annsetu", "briefready", "brandguard"] });
}
