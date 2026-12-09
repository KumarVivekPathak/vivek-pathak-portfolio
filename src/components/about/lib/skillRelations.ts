import type { Skill } from "@/data/skills";

/** For every skill id, the ids of other skills that share at least one `usedIn` project. */
export function buildSkillRelations(list: Skill[]): Map<string, string[]> {
  const byProject = new Map<string, string[]>();
  for (const s of list) {
    for (const p of s.usedIn ?? []) {
      const ids = byProject.get(p);
      if (ids) ids.push(s.id);
      else byProject.set(p, [s.id]);
    }
  }

  const relations = new Map<string, string[]>();
  for (const s of list) {
    const related = new Set<string>();
    for (const p of s.usedIn ?? []) for (const id of byProject.get(p) ?? []) if (id !== s.id) related.add(id);
    relations.set(s.id, [...related]);
  }
  return relations;
}
