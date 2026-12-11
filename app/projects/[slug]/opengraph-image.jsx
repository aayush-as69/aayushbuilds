import SocialImage, { socialSize } from "@/components/SocialImage";
import { projects } from "@/data/projects";

export const size = socialSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateImageMetadata({ params }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  return [
    {
      id: "og",
      alt: project
        ? `${project.name} — ${project.tagline}. A project by Aayush Singh.`
        : "A project by Aayush Singh",
      size,
      contentType,
    },
  ];
}

export default async function OpengraphImage({ params }) {
  const { slug } = await params;
  const project =
    projects.find((item) => item.slug === slug) || projects[0];
  return SocialImage({
    label: `aayushbuilds. / ${project.category}`,
    title: project.name,
    description: project.tagline,
  });
}
