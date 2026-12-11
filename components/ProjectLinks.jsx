import Arrow from "@/components/Arrow";
export default function ProjectLinks({ project }) {
  return (
    <ul className="link-list project-links" aria-label={`${project.name} links`}>
      <li>
        <a href={project.github} aria-label={`${project.name} on GitHub`}>
          GitHub <Arrow />
        </a>
      </li>
      {project.liveDemo && (
        <li>
          <a href={project.liveDemo} aria-label={`${project.name} live demo`}>
            Live demo <Arrow />
          </a>
        </li>
      )}
    </ul>
  );
}
