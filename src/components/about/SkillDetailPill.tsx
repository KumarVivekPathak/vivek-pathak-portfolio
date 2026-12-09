import { SKILL_GROUPS, type Skill } from "@/data/skills";
import { cn } from "@/lib/utils";

/** Hovered / selected skill: group, name and the projects it was used in. */
const SkillDetailPill = ({ skill, className }: { skill: Skill; className?: string }) => {
  const group = SKILL_GROUPS[skill.group];
  const usedIn = skill.usedIn?.filter(Boolean) ?? [];

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "rounded-2xl border border-line bg-surface/85 px-4 py-2.5 md:px-5 md:py-3.5 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.8)] backdrop-blur-md",
        className,
      )}
    >
      {/* key → remount → the 0.2s fade/translate replays on every change */}
      <div
        key={skill.id}
        className="animate-in fade-in slide-in-from-bottom-1 duration-200 ease-expo-out motion-reduce:animate-none"
      >
        <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
          <span aria-hidden className="size-1.5 rounded-full" style={{ background: group.color }} />
          {group.label}
        </p>
        <p className="mt-0.5 font-display text-lg md:mt-1 md:text-[22px] leading-tight font-bold tracking-[-0.01em] text-fg">{skill.label}</p>
        {usedIn.length > 0 && (
          <p className="mt-1 line-clamp-1 text-[12px] leading-snug text-muted-foreground md:mt-1.5 md:line-clamp-none md:text-[13px]">
            <span className="mr-1.5 font-mono text-[11px] tracking-[0.12em] text-dim uppercase">Used in:</span>
            {usedIn.join(", ")}
          </p>
        )}
      </div>
    </div>
  );
};

export default SkillDetailPill;
