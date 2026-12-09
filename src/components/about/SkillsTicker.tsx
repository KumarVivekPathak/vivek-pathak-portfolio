import { skills } from "@/data/skills";

type Props = {
  /** Hovering an item highlights that skill on the globe. */
  onHover: (id: string | null) => void;
};

/** Infinite marquee of every skill label. The list is rendered twice for a seamless loop. */
const SkillsTicker = ({ onHover }: Props) => {
  const row = (copy: number) => (
    <ul
      aria-hidden={copy > 0 || undefined}
      className="flex shrink-0 items-center"
      onMouseLeave={() => onHover(null)}
    >
      {skills.map((s) => (
        <li key={s.id} className="flex items-center">
          <span
            className="cursor-default px-5 transition-colors duration-200 hover:text-aqua"
            onMouseEnter={() => onHover(s.id)}
          >
            {s.label}
          </span>
          <span aria-hidden className="text-line">
            •
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="group/ticker relative overflow-hidden border-y border-line py-5 font-mono text-[13px] tracking-[0.12em] text-dim uppercase select-none">
      <p className="sr-only">Skills: {skills.map((s) => s.label).join(", ")}</p>
      <div
        aria-hidden
        className="flex w-max animate-ticker group-hover/ticker:[animation-play-state:paused] motion-reduce:animate-none"
      >
        {row(0)}
        {row(1)}
      </div>
      {/* Edge fades */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-linear-to-r from-bg to-transparent md:w-28" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-linear-to-l from-bg to-transparent md:w-28" />
    </div>
  );
};

export default SkillsTicker;
