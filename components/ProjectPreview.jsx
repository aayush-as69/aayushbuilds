import Image from "next/image";

export default function ProjectPreview({ project, priority = false, sizes }) {
  if (!project.shot) return null;

  return (
    <div className={`project-preview preview-${project.slug}`}>
      <Image
        src={project.shot}
        alt={`${project.name} product screenshot`}
        width={project.shotWidth || 1200}
        height={project.shotHeight || 750}
        sizes={sizes}
        priority={priority}
      />
    </div>
  );
}
