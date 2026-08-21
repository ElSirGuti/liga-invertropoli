import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { updateSeason } from "@/lib/actions/seasons";
import { EditEntityForm } from "@/components/admin/edit-entity-form";
import { SeasonFormFields } from "@/components/admin/season-form-fields";
import { SeasonTeamsManager } from "@/components/admin/season-teams-manager";
import { SetActiveSeasonButton } from "@/components/admin/set-active-season-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function EditSeasonPage({
  params,
}: {
  params: Promise<{ seasonId: string }>;
}) {
  const { seasonId } = await params;
  const supabase = await createClient();

  const [{ data: season }, { data: seasonTeams }, { data: allTeams }] = await Promise.all([
    supabase.from("seasons").select("*").eq("id", seasonId).maybeSingle(),
    supabase.from("season_teams").select("team_id, team:teams(id, name)").eq("season_id", seasonId),
    supabase.from("teams").select("id, name").order("name"),
  ]);
  if (!season) notFound();

  const participatingTeams = (seasonTeams ?? [])
    .map((st) => st.team)
    .filter((t): t is { id: string; name: string } => Boolean(t));
  const participatingIds = new Set(participatingTeams.map((t) => t.id));
  const availableTeams = (allTeams ?? []).filter((t) => !participatingIds.has(t.id));

  const updateWithId = updateSeason.bind(null, seasonId);

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-3xl font-bold tracking-tight">{season.name}</h1>
          {season.is_active && <Badge>Activa</Badge>}
        </div>
        <div className="flex flex-wrap gap-2">
          <SetActiveSeasonButton seasonId={season.id} isActive={season.is_active} />
          <Link href={`/admin/temporadas/${season.id}/roster`}>
            <Button variant="outline" size="sm">
              Gestionar plantillas
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Datos de la temporada</CardTitle>
        </CardHeader>
        <CardContent>
          <EditEntityForm action={updateWithId}>
            <SeasonFormFields key={JSON.stringify(season)} season={season} />
          </EditEntityForm>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Equipos participantes</CardTitle>
        </CardHeader>
        <CardContent>
          <SeasonTeamsManager
            seasonId={season.id}
            participatingTeams={participatingTeams}
            availableTeams={availableTeams}
          />
        </CardContent>
      </Card>
    </div>
  );
}
