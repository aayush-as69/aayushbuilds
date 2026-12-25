import SocialImage, { socialSize } from "@/components/SocialImage";
import { projects } from "@/data/projects";

export const alt = "Work by Aayush Singh. Beside it, a fan of engraved project cards led by AnnSetu.";
export const size = socialSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return SocialImage({ tagline: `${projects.length} projects, explained in plain words.`, cards: ["annsetu", "briefready", "brandguard"] });
}
