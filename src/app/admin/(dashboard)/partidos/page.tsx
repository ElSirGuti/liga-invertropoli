import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const statusLabel: Record<string, string> = {
  scheduled: "Programado",
  in_progress: "En juego",
  finished: "Finalizado",
  postponed: "Postergado",
  cancelled: "Cancelado",
};

export default async function AdminPartidosPage() {
  const supabase = await createClient();
  const { data: matches } = await supabase
    .from("matches")
    .select(
      "*, home_team:teams!matches_home_team_id_fkey(name), away_team:teams!matches_away_team_id_fkey(name), season:seasons(name)"
    )
    .order("match_date", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Partidos</h1>
        <Link href="/admin/partidos/nuevo">
          <Button>Nuevo partido</Button>
        </Link>
      </div>

      <div className="space-y-3">
        {matches?.map((m) => (
          <Link key={m.id} href={`/admin/partidos/${m.id}`}>
            <Card className="transition-colors hover:bg-muted">
              <CardContent className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">
                    {m.home_team?.name} {m.status === "finished" ? `${m.home_score} - ${m.away_score}` : "vs"}{" "}
                    {m.away_team?.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {m.season?.name} · {new Date(m.match_date).toLocaleString("es-CO")}
                  </p>
                </div>
                <Badge variant="outline" className="self-start sm:self-auto">
                  {statusLabel[m.status]}
                </Badge>
              </CardContent>
            </Card>
          </Link>
        ))}
        {(!matches || matches.length === 0) && (
          <p className="text-muted-foreground">No hay partidos cargados todavía.</p>
        )}
      </div>
    </div>
  );
}
