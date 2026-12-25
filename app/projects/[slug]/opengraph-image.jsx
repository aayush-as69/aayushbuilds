import SocialImage, { socialSize } from "@/components/SocialImage";
import { projects } from "@/data/projects";
import { questions } from "@/data/questions";

export const size = socialSize;
export const contentType = "image/png";

const questionFor = (slug) => questions.find((item) => item.slug === slug)?.question;

// Next.js only draws these at build time when the image id is listed with the slug.
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug, __metadata_id__: "og" }));
}

export async function generateImageMetadata({ params }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  return [
    {
      id: "og",
      alt: project
        ? `${project.name}, a project by Aayush Singh. ${questionFor(slug) || `${project.tagline}.`}`
        : "A project by Aayush Singh",
      size,
      contentType,
    },
  ];
}

export default async function OpengraphImage({ params }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug) || projects[0];
  const question = questionFor(project.slug);
  return SocialImage({ question, tagline: question ? undefined : project.tagline, cards: [project.slug] });
}
