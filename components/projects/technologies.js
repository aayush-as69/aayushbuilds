import { projects } from "../../data/projects.js";

// Drops a note in brackets, so "PostgreSQL (PGlite)" counts as "PostgreSQL".
export const technologyName = (entry) => entry.replace(/ \(.*\)$/, "");

export const technologiesIn = ({ tech }) => tech.map(technologyName);

const used = projects.flatMap(technologiesIn);

// Every technology with the number of projects that use it, most used first.
export const technologies = [...new Set(used)]
  .map((name) => ({ name, count: used.filter((other) => other === name).length }))
  .sort((a, b) => b.count - a.count);

// The project list, filtered to one technology. Null when no project uses it.
export function filterUrl(entry) {
  const name = technologyName(entry);
  return technologies.some((item) => item.name === name) ? `/projects?with=${encodeURIComponent(name)}#work` : null;
}
