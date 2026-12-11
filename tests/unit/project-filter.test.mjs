import test from "node:test";
import assert from "node:assert/strict";

import { filterProjects } from "../../lib/projectFilter.js";
import { projects } from "../../data/projects.js";

test("returns all projects when category is All and query is empty", () => {
  const res = filterProjects(projects, { category: "All", query: "" });
  assert.equal(res.length, projects.length);
});

test("filters accurately by category", () => {
  const civic = filterProjects(projects, { category: "Civic Technology", query: "" });
  assert.ok(civic.some((p) => p.slug === "terrasync"));
  assert.ok(!civic.some((p) => p.slug === "maskchat"));

  const devTools = filterProjects(projects, { category: "Developer Tools", query: "" });
  assert.ok(devTools.some((p) => p.slug === "bharatcode-atlas"));
  assert.ok(devTools.some((p) => p.slug === "briefready"));
});

test("filters case-insensitively by tech stack and problem text", () => {
  const pgvector = filterProjects(projects, { category: "All", query: "  pgvector " });
  assert.equal(pgvector.length, 1);
  assert.equal(pgvector[0].slug, "exceptionpilot");

  const socket = filterProjects(projects, { category: "All", query: "socket.io" });
  assert.ok(socket.some((p) => p.slug === "maskchat"));
});

test("returns empty array when category and search have no match", () => {
  const none = filterProjects(projects, {
    category: "Civic Technology",
    query: "nonexistent-stack-xyz",
  });
  assert.deepEqual(none, []);
});
