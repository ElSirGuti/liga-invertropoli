"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, XIcon } from "lucide-react";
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
  const [open, setOpen] = useState(false);

  // Cerrar el drawer mobile al navegar a otra sección (ajuste de estado durante el
  // render, no en un efecto — evita el re-render en cascada que warea react-hooks).
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  const navContent = (
    <>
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
    </>
  );

  return (
    <>
      {/* Barra superior mobile: hamburguesa que abre el drawer */}
      <div className="flex items-center justify-between border-b bg-muted/30 p-3 lg:hidden">
        <p className="font-heading text-lg font-bold">⚽ Admin</p>
        <button
          aria-label="Abrir menú"
          onClick={() => setOpen(true)}
          className="flex size-9 items-center justify-center rounded-md hover:bg-muted"
        >
          <MenuIcon className="size-5" />
        </button>
      </div>

      {/* Fondo oscuro detrás del drawer mobile */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar: fijo en desktop, drawer deslizante en mobile */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between border-r bg-background p-4 shadow-xl transition-transform duration-200",
          open ? "translate-x-0" : "-translate-x-full",
          "lg:static lg:z-auto lg:w-56 lg:shrink-0 lg:translate-x-0 lg:bg-muted/30 lg:shadow-none"
        )}
      >
        <button
          aria-label="Cerrar menú"
          onClick={() => setOpen(false)}
          className="mb-2 flex size-8 items-center justify-center self-end rounded-md hover:bg-muted lg:hidden"
        >
          <XIcon className="size-4" />
        </button>
        {navContent}
      </aside>
    </>
  );
}
