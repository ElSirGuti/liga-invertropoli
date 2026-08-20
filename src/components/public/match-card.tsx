import Link from "next/link";
import { TeamCrest } from "@/components/public/team-crest";

type Team = { id: string; name: string; slug: string; logo_url?: string | null };

export type MatchCardData = {
  id: string;
  status: string;
  match_date: string;
  home_score: number;
  away_score: number;
  home_team: Team | null;
  away_team: Team | null;
};

function StatusTag({ status, matchDate }: { status: string; matchDate: string }) {
  if (status === "in_progress") {
    return (
      <span className="flex items-center gap-1 text-[11px] font-semibold text-red-400">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
        EN VIVO
      </span>
    );
  }
  if (status === "finished") {
    return <span className="text-[11px] font-medium text-muted-foreground">Finalizado</span>;
  }
  if (status === "postponed") {
    return <span className="text-[11px] font-medium text-amber-400">Postergado</span>;
  }
  if (status === "cancelled") {
    return <span className="text-[11px] font-medium text-muted-foreground line-through">Cancelado</span>;
  }
  return (
    <span className="text-[11px] font-medium text-muted-foreground">
      {new Date(matchDate).toLocaleString("es-CO", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
    </span>
  );
}

function TeamLine({
  team,
  score,
  showScore,
  emphasize,
}: {
  team: Team | null;
  score: number;
  showScore: boolean;
  emphasize: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <TeamCrest name={team?.name ?? "—"} logoUrl={team?.logo_url} size="sm" />
        <span className={`truncate text-sm ${emphasize ? "font-semibold text-foreground" : "text-foreground/90"}`}>
          {team?.name ?? "—"}
        </span>
      </div>
      {showScore && <span className={`tabular-nums text-sm ${emphasize ? "font-bold" : "font-medium"}`}>{score}</span>}
    </div>
  );
}

export function MatchCard({ match }: { match: MatchCardData }) {
  const showScore = match.status === "finished" || match.status === "in_progress";
  const homeWins = showScore && match.home_score > match.away_score;
  const awayWins = showScore && match.away_score > match.home_score;

  return (
    <Link
      href={`/partidos/${match.id}`}
      className="block rounded-lg border border-border bg-card px-3 py-2.5 transition-colors hover:bg-secondary/50"
    >
      <div className="mb-1.5 flex justify-end">
        <StatusTag status={match.status} matchDate={match.match_date} />
      </div>
      <div className="space-y-1">
        <TeamLine team={match.home_team} score={match.home_score} showScore={showScore} emphasize={homeWins} />
        <TeamLine team={match.away_team} score={match.away_score} showScore={showScore} emphasize={awayWins} />
      </div>
    </Link>
  );
}
