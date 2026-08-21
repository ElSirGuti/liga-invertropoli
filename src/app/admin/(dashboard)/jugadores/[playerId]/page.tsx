import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updatePlayer, deletePlayer } from "@/lib/actions/players";
import { EditEntityForm } from "@/components/admin/edit-entity-form";
import { PlayerFormFields } from "@/components/admin/player-form-fields";
import { LinkPlayerUserForm } from "@/components/admin/link-player-user-form";
import { TogglePlayerActiveButton } from "@/components/admin/toggle-player-active-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPlayerName } from "@/lib/utils";

export default async function EditPlayerPage({
  params,
}: {
  params: Promise<{ playerId: string }>;
}) {
  const { playerId } = await params;
  const supabase = await createClient();
  const [{ data: player }, { data: profile }] = await Promise.all([
    supabase.from("players").select("*").eq("id", playerId).maybeSingle(),
    supabase.from("profiles").select("*").eq("player_id", playerId).maybeSingle(),
  ]);
  if (!player) notFound();

  const updateWithId = updatePlayer.bind(null, playerId);
  const deleteWithId = deletePlayer.bind(null, playerId);

  return (
    <div className="max-w-lg space-y-6">
      <Card>
        <CardHeader className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="flex flex-wrap items-center gap-2">
            {formatPlayerName(player.full_name, player.nickname)}
            {!player.is_active && <Badge variant="outline">Inactivo</Badge>}
          </CardTitle>
          <TogglePlayerActiveButton playerId={playerId} isActive={player.is_active} />
        </CardHeader>
        <CardContent>
          <EditEntityForm action={updateWithId} deleteAction={deleteWithId}>
            <PlayerFormFields key={JSON.stringify(player)} player={player} />
          </EditEntityForm>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Cuenta de usuario</CardTitle>
        </CardHeader>
        <CardContent>
          {profile ? (
            <p className="text-sm">
              Vinculado al usuario <code className="text-xs">{profile.id}</code>
            </p>
          ) : (
            <LinkPlayerUserForm playerId={playerId} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
