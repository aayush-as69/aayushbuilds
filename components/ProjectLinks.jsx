import Arrow from "@/components/Arrow";

export default function ProjectLinks({ project: { name, github, liveDemo }, children }) {
  return (
    <ul className="link-list project-links" aria-label={`${name} links`}>
      {children && <li>{children}</li>}
      {liveDemo && <li><a href={liveDemo} aria-label={`${name} live demo`}>Live demo <Arrow /></a></li>}
      <li><a href={github} aria-label={`${name} on GitHub`}>GitHub <Arrow /></a></li>
    </ul>
  );
}
