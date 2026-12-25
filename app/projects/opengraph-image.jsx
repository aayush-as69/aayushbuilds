import SocialImage, { socialSize } from "@/components/SocialImage";
import { projects } from "@/data/projects";
import { questions } from "@/data/questions";

export const alt = "Projects by Aayush Singh. Beside it, a fan of engraved project cards led by AnnSetu.";
export const size = socialSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return SocialImage({ tagline: `${projects.length} projects, and ${questions.length} you can try right here.`, cards: ["annsetu", "briefready", "brandguard"] });
}
