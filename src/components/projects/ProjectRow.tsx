import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";
import ProjectMedia from "./ProjectMedia";

const LINKS = [
  { key: "live", label: "Live", aria: (t: string) => `Open ${t} live site` },
  { key: "playStore", label: "Play Store", aria: (t: string) => `Open ${t} on the Play Store` },
  { key: "github", label: "GitHub", aria: (t: string) => `Open ${t} source code on GitHub` },
] as const;

type Props = { project: Project; index: number };

/** One "sheet": media + text, alternating sides on desktop, stacked (media first) on mobile. */
const ProjectRow = ({ project, index }: Props) => {
  const mediaLeft = index % 2 === 0;
  const headingId = `project-${project.id}`;
  const links = LINKS.flatMap((l) => {
    const href = project.links?.[l.key];
    return href ? [{ ...l, href }] : [];
  });

  return (
    <article
      data-project-row
      aria-labelledby={headingId}
      className={cn(
        "group/row grid items-center md:gap-16",
mediaLeft ? "md:grid-cols-[52fr_48fr]" : "md:grid-cols-[48fr_52fr]",
      )}
    >
      <div className={cn(!mediaLeft && "md:order-2")}>
        <ProjectMedia project={project} eager={index === 0} />
      </div>

      <div className="relative z-10 mt-5 md:mt-0">
        <h3
          id={headingId}
          data-project-reveal
          className="line-clamp-2 font-display text-[26px] leading-[1.15] font-bold text-aqua md:text-[clamp(28px,2.6vw,38px)]"
        >
          {project.title}
        </h3>

        {/* Callout card: overlaps the media edge by 48px on desktop */}
        <div
          data-project-reveal
          className={cn(
            "mt-4 rounded-[14px] border border-line bg-surface/92 px-5.5 py-5 text-left text-[15px] leading-[1.65] text-muted-foreground shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-sm",
            "transition-[translate,border-color] duration-600 ease-expo-out pointer-fine:group-hover/row:-translate-y-1 pointer-fine:group-hover/row:border-aqua/35",
          )}
        >
          {project.description}
        </div>

        <ul
          data-project-reveal
          aria-label="Tech stack"
          className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 font-mono text-xs text-aqua"
        >
          {project.tech.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>

        {links.length > 0 && (
          
<ul data-project-reveal className="mt-2 flex flex-wrap gap-x-6 md:mt-3">
            {links.map((l) => (
              <li key={l.key}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={l.aria(project.title)}
                  className="inline-flex min-h-11 items-center rounded-sm font-mono text-[11px] tracking-[0.12em] text-dim uppercase transition-colors duration-200 hover:text-aqua focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aqua md:min-h-0"
                >
                  {l.label} <span aria-hidden className="ml-1">↗</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
};

export default ProjectRow;
