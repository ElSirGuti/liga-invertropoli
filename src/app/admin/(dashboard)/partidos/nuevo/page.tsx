import { createClient } from "@/lib/supabase/server";
import { NewMatchForm } from "@/components/admin/new-match-form";

export default async function NewMatchPage() {
  const supabase = await createClient();
  const { data: seasons } = await supabase
    .from("seasons")
    .select("id, name, season_teams(team:teams(id, name))")
    .order("start_date", { ascending: false });

  const mapped = (seasons ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    teams: (s.season_teams ?? [])
      .map((st) => st.team)
      .filter((t): t is { id: string; name: string } => Boolean(t)),
  }));

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl font-bold tracking-tight">Nuevo partido</h1>
      <NewMatchForm seasons={mapped} />
    </div>
  );
}
