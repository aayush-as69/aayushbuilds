import Image from "next/image";

export default function ProjectPreview({ project, sizes }) {
  if (!project.shot) return null;

  return (
    <div className="project-preview">
      <Image
        src={project.shot}
        alt={`${project.name} product screenshot`}
        width={project.shotWidth || 1200}
        height={project.shotHeight || 750}
        sizes={sizes}
        loading="eager"
      />
    </div>
  );
}
