export function filterProjects(list, { category = "All", query = "" } = {}) {
  const normalizedQuery = query.trim().toLowerCase();

  return list.filter((project) => {
    const categoryMatch =
      category === "All" ||
      (project.categories || []).includes(category) ||
      project.category.toLowerCase().includes(category.toLowerCase());

    if (!categoryMatch) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      project.name,
      project.tagline,
      project.summary,
      project.problem,
      project.category,
      project.context,
      ...(project.tech || []),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}
