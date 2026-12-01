import Link from "next/link";

const links = [
  { href: "/#about", label: "About" },
  { href: "/#projects", label: "Projects" },
  { href: "/#contact", label: "Contact" },
];

const Navbar = () => {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav className="mx-auto flex h-20 max-w-360 items-center justify-between px-5 md:px-12">
        <Link href="/#home" className="font-display text-lg font-bold">
          VP
        </Link>
        <ul className="flex items-center gap-6 font-mono text-[13px] uppercase tracking-[0.12em]">
          {links.map((link, i) => (
            <li key={link.href}>
              <Link href={link.href} className="text-muted-foreground transition-colors hover:text-foreground">
                <span className="mr-1 text-aqua">0{i + 1}</span>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
};

export default Navbar;
