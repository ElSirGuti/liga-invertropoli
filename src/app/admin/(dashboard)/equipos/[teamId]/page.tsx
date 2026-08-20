import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateTeam, deleteTeam } from "@/lib/actions/teams";
import { EditEntityForm } from "@/components/admin/edit-entity-form";
import { TeamFormFields } from "@/components/admin/team-form-fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function EditTeamPage({ params }: { params: Promise<{ teamId: string }> }) {
  const { teamId } = await params;
  const supabase = await createClient();
  const { data: team } = await supabase.from("teams").select("*").eq("id", teamId).maybeSingle();
  if (!team) notFound();

  const updateWithId = updateTeam.bind(null, teamId);
  const deleteWithId = deleteTeam.bind(null, teamId);

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>{team.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <EditEntityForm action={updateWithId} deleteAction={deleteWithId}>
          <TeamFormFields key={JSON.stringify(team)} team={team} />
        </EditEntityForm>
      </CardContent>
    </Card>
  );
}
