"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/#about", label: "About" },
  { href: "/#projects", label: "Projects" },
  { href: "/#contact", label: "Contact" },
];

const RESUME_HREF = "/resume/Vivek_Pathak_Resume.pdf";

const ResumeButton = ({ className, onClick }: { className?: string; onClick?: () => void }) => (
  <a
    href={RESUME_HREF}
    download
    onClick={onClick}
    className={cn(
      "group relative inline-flex items-center gap-2 overflow-hidden rounded-lg border-2 border-aqua px-4 py-2",
      "text-lg font-semibold text-aqua transition-colors duration-500 hover:text-ink focus-visible:text-ink",
      "outline-none focus-visible:ring-2 focus-visible:ring-aqua focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      className,
    )}
  >
    {/* Slanted aqua fill: skewed so the bottom edge leads and the top trails.
        Oversized (-left/w) so the skewed corners still cover the button at rest. */}
    <span
      aria-hidden
      className="pointer-events-none absolute inset-y-0 left-[-20%] w-[140%] -translate-x-full skew-x-20 bg-aqua transition-[translate] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] group-hover:translate-x-0 group-focus-visible:translate-x-0"
    />
    <span className="relative z-10 inline-flex items-center gap-2">
      <Download className="size-4" aria-hidden />
      Résumé
    </span>
  </a>
);

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const solid = scrolled || open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
        solid ? "border-line backdrop-blur-sm" : "border-transparent bg-transparent",
      )}
    >
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-end px-6">
        {/* Desktop */}
        <div className="hidden items-center gap-9 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "relative py-1 text-lg font-semibold text-muted-foreground transition-colors duration-300 hover:text-fg",
                // Aqua underline that grows from the left on hover / keyboard focus
                "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-aqua",
                "after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 focus-visible:after:scale-x-100",
              )}
            >
              {link.label}
            </Link>
          ))}
          <ResumeButton />
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="text-muted-foreground transition-colors hover:text-fg md:hidden"
        >
          {open ? <X className="size-5.5" aria-hidden /> : <Menu className="size-5.5" aria-hidden />}
        </button>
      </nav>

      {/* Mobile panel */}
      {open && (
        <div className="border-t border-line bg-surface/70 backdrop-blur-md md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-6 py-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="py-2 font-medium text-fg transition-colors hover:text-muted-foreground"
              >
                {link.label}
              </Link>
            ))}
            <ResumeButton
              onClick={() => setOpen(false)}
              className="mt-2 w-fit px-5 py-2.5 text-base font-medium"
            />
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
