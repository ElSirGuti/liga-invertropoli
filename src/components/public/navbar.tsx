"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

const links = [
  { href: "/", label: "Inicio" },
  { href: "/tabla", label: "Tabla" },
  { href: "/partidos", label: "Partidos" },
  { href: "/equipos", label: "Equipos" },
  { href: "/jugadores", label: "Jugadores" },
];

export function Navbar({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4">
        <Link
          href="/"
          className="font-heading flex items-center gap-2 py-3 text-xl font-bold tracking-tight"
        >
          <span className="text-primary">⚽</span> Liga Invertropoli
        </Link>
        <div className="flex items-center gap-2">
          <nav className="flex gap-1 text-sm">
            {links.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "border-b-2 px-3 py-3 font-medium transition-colors",
                    active
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:border-white/20 hover:text-foreground"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          {isAdmin && (
            <Link href="/admin" className={cn(buttonVariants({ size: "sm", variant: "secondary" }), "ml-1")}>
              Admin
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
