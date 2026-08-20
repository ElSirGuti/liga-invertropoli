import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateTeam, deleteTeam } from "@/lib/actions/teams";
import { EditEntityForm } from "@/components/admin/edit-entity-form";
import { TeamFormFields } from "@/components/admin/team-form-fields";
import { TeamRosterManager } from "@/components/admin/team-roster-manager";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function EditTeamPage({
  params,
  searchParams,
}: {
  params: Promise<{ teamId: string }>;
  searchParams: Promise<{ temporada?: string }>;
}) {
  const { teamId } = await params;
  const { temporada } = await searchParams;
  const supabase = await createClient();

  const { data: team } = await supabase.from("teams").select("*").eq("id", teamId).maybeSingle();
  if (!team) notFound();

  const { data: seasonTeams } = await supabase
    .from("season_teams")
    .select("season:seasons(id, name, slug, is_active)")
    .eq("team_id", teamId);

  const seasons = (seasonTeams ?? [])
    .map((st) => st.season)
    .filter((s): s is { id: string; name: string; slug: string; is_active: boolean } => Boolean(s));

  const season = temporada
    ? seasons.find((s) => s.slug === temporada)
    : (seasons.find((s) => s.is_active) ?? seasons[0]);

  const [{ data: roster }, { data: allPlayers }] = season
    ? await Promise.all([
        supabase
          .from("team_season_players")
          .select("player_id, team_id, jersey_number, is_captain, player:players(full_name, is_external)")
          .eq("season_id", season.id)
          .eq("team_id", teamId),
        supabase.from("players").select("id, full_name").eq("is_active", true).order("full_name"),
      ])
    : [{ data: [] }, { data: [] }];

  const rosteredIds = new Set((roster ?? []).map((r) => r.player_id));
  const availablePlayers = (allPlayers ?? []).filter((p) => !rosteredIds.has(p.id));

  const updateWithId = updateTeam.bind(null, teamId);
  const deleteWithId = deleteTeam.bind(null, teamId);

  return (
    <div className="max-w-lg space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{team.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <EditEntityForm action={updateWithId} deleteAction={deleteWithId}>
            <TeamFormFields key={JSON.stringify(team)} team={team} />
          </EditEntityForm>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Plantilla</CardTitle>
          {seasons.length > 1 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {seasons.map((s) => (
                <Link key={s.id} href={`/admin/equipos/${teamId}?temporada=${s.slug}`}>
                  <Badge variant={season?.id === s.id ? "default" : "outline"}>{s.name}</Badge>
                </Link>
              ))}
            </div>
          )}
        </CardHeader>
        <CardContent>
          {season ? (
            <TeamRosterManager
              seasonId={season.id}
              teamId={teamId}
              roster={roster ?? []}
              availablePlayers={availablePlayers}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              Este equipo todavía no participa en ninguna temporada. Agregalo desde{" "}
              <Link href="/admin/temporadas" className="underline">
                Temporadas
              </Link>
              .
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
