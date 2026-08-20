"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/temporadas", label: "Temporadas" },
  { href: "/admin/equipos", label: "Equipos" },
  { href: "/admin/jugadores", label: "Jugadores" },
  { href: "/admin/jornadas", label: "Jornadas" },
  { href: "/admin/partidos", label: "Partidos" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-56 shrink-0 flex-col justify-between border-r bg-muted/30 p-4">
      <div className="space-y-1">
        <p className="mb-1 px-2 font-heading text-lg font-bold">⚽ Admin</p>
        <Link
          href="/"
          className="mb-3 block rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:underline"
        >
          ← Ver sitio público
        </Link>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "block rounded-md px-3 py-2 text-sm hover:bg-muted",
              pathname === link.href && "bg-muted font-medium"
            )}
          >
            {link.label}
          </Link>
        ))}
      </div>
      <form action={signOut}>
        <Button variant="outline" size="sm" className="w-full" type="submit">
          Cerrar sesión
        </Button>
      </form>
    </aside>
  );
}
