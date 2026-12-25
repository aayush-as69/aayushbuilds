import { projects } from "../../data/projects.js";

const aliases = { "GitHub REST API": "GitHub API", PGlite: "PostgreSQL" };

// Drops the version or note from a stack entry: "Next.js 16" and "Next.js 15" are both "Next.js".
export function technologyName(entry) {
  const name = entry.replace(/ \(.*\)$/, "").replace(/ \d[\d.]*$/, "");
  return aliases[name] || name;
}

export function technologiesIn({ tech }) {
  return [...new Set(tech.map(technologyName))];
}

const used = projects.flatMap(technologiesIn);

// Every technology with the number of projects that use it, most used first.
export const technologies = [...new Set(used)]
  .map((name) => ({ name, count: used.filter((other) => other === name).length }))
  .sort((a, b) => b.count - a.count);

// The project list, filtered to one technology. Null when no project uses it.
export function filterUrl(name) {
  return technologies.some((item) => item.name === name) ? `/projects?with=${encodeURIComponent(name)}#work` : null;
}
