"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
          className="font-heading flex items-center gap-2 py-3 text-lg font-bold tracking-tight sm:text-xl"
        >
          <span className="text-primary">⚽</span> Liga Invertropoli
        </Link>

        {/* Desktop: nav horizontal completa */}
        <div className="hidden items-center gap-2 sm:flex">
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

        {/* Mobile: menú desplegable */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<button aria-label="Abrir menú" />}
            className="flex size-9 items-center justify-center rounded-md text-foreground sm:hidden"
          >
            <MenuIcon className="size-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {links.map((link) => (
              <DropdownMenuItem key={link.href} render={<Link href={link.href} />}>
                {link.label}
              </DropdownMenuItem>
            ))}
            {isAdmin && (
              <DropdownMenuItem render={<Link href="/admin" />}>Admin</DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
