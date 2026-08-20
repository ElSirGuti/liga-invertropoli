// Tipos manuales que reflejan supabase/migrations/*.sql
// Reemplazar por `npx supabase gen types typescript --project-id <ref> > src/lib/types/database.types.ts`
// una vez que el proyecto Supabase esté creado y las migraciones aplicadas.
//
// Nota: el array `Relationships` de cada tabla/vista es lo que le permite a supabase-js
// tipar correctamente los `select` con embeds (ej. `.select("*, team:teams(name)")`).
// Sin esto, cualquier select con join resuelve a `never`.

export type PlayerPosition = "GK" | "DEF" | "MID" | "FWD";
export type MatchStatus = "scheduled" | "in_progress" | "finished" | "postponed" | "cancelled";
export type MatchEventType = "goal" | "own_goal" | "yellow_card" | "red_card";
export type ParticipantRole = "starter" | "substitute";
export type ProfileRole = "admin" | "player";

export interface Database {
  public: {
    Tables: {
      teams: {
        Row: {
          id: string;
          name: string;
          slug: string;
          short_name: string | null;
          logo_url: string | null;
          primary_color: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          short_name?: string | null;
          logo_url?: string | null;
          primary_color?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["teams"]["Insert"]>;
        Relationships: [];
      };
      players: {
        Row: {
          id: string;
          full_name: string;
          nickname: string | null;
          photo_url: string | null;
          position: PlayerPosition | null;
          birth_date: string | null;
          is_external: boolean;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          full_name: string;
          nickname?: string | null;
          photo_url?: string | null;
          position?: PlayerPosition | null;
          birth_date?: string | null;
          is_external?: boolean;
          is_active?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["players"]["Insert"]>;
        Relationships: [];
      };
      seasons: {
        Row: {
          id: string;
          name: string;
          slug: string;
          is_active: boolean;
          start_date: string | null;
          end_date: string | null;
          points_win: number;
          points_draw: number;
          points_loss: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          is_active?: boolean;
          start_date?: string | null;
          end_date?: string | null;
          points_win?: number;
          points_draw?: number;
          points_loss?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["seasons"]["Insert"]>;
        Relationships: [];
      };
      season_teams: {
        Row: {
          id: string;
          season_id: string;
          team_id: string;
        };
        Insert: {
          id?: string;
          season_id: string;
          team_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["season_teams"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "season_teams_season_id_fkey";
            columns: ["season_id"];
            isOneToOne: false;
            referencedRelation: "seasons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "season_teams_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      team_season_players: {
        Row: {
          id: string;
          season_id: string;
          team_id: string;
          player_id: string;
          jersey_number: number | null;
          is_captain: boolean;
        };
        Insert: {
          id?: string;
          season_id: string;
          team_id: string;
          player_id: string;
          jersey_number?: number | null;
          is_captain?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["team_season_players"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "team_season_players_season_id_fkey";
            columns: ["season_id"];
            isOneToOne: false;
            referencedRelation: "seasons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "team_season_players_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "team_season_players_player_id_fkey";
            columns: ["player_id"];
            isOneToOne: false;
            referencedRelation: "players";
            referencedColumns: ["id"];
          },
        ];
      };
      game_days: {
        Row: {
          id: string;
          season_id: string;
          date: string;
          venue: string | null;
          start_time: string | null;
          end_time: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          season_id: string;
          date: string;
          venue?: string | null;
          start_time?: string | null;
          end_time?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["game_days"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "game_days_season_id_fkey";
            columns: ["season_id"];
            isOneToOne: false;
            referencedRelation: "seasons";
            referencedColumns: ["id"];
          },
        ];
      };
      matches: {
        Row: {
          id: string;
          season_id: string;
          game_day_id: string | null;
          home_team_id: string;
          away_team_id: string;
          match_date: string;
          duration_minutes: number;
          venue: string | null;
          status: MatchStatus;
          home_score: number;
          away_score: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          season_id: string;
          game_day_id?: string | null;
          home_team_id: string;
          away_team_id: string;
          match_date: string;
          duration_minutes?: number;
          venue?: string | null;
          status?: MatchStatus;
          home_score?: number;
          away_score?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["matches"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "matches_season_id_fkey";
            columns: ["season_id"];
            isOneToOne: false;
            referencedRelation: "seasons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "matches_game_day_id_fkey";
            columns: ["game_day_id"];
            isOneToOne: false;
            referencedRelation: "game_days";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "matches_home_team_id_fkey";
            columns: ["home_team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "matches_away_team_id_fkey";
            columns: ["away_team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      match_participants: {
        Row: {
          id: string;
          match_id: string;
          team_id: string;
          player_id: string;
          role: ParticipantRole;
          is_goalkeeper: boolean;
          is_captain: boolean;
          entered_minute: number | null;
          exited_minute: number | null;
          substituted_for_player_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          match_id: string;
          team_id: string;
          player_id: string;
          role?: ParticipantRole;
          is_goalkeeper?: boolean;
          is_captain?: boolean;
          entered_minute?: number | null;
          exited_minute?: number | null;
          substituted_for_player_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["match_participants"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "match_participants_match_id_fkey";
            columns: ["match_id"];
            isOneToOne: false;
            referencedRelation: "matches";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "match_participants_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "match_participants_player_id_fkey";
            columns: ["player_id"];
            isOneToOne: false;
            referencedRelation: "players";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "match_participants_substituted_for_player_id_fkey";
            columns: ["substituted_for_player_id"];
            isOneToOne: false;
            referencedRelation: "players";
            referencedColumns: ["id"];
          },
        ];
      };
      match_events: {
        Row: {
          id: string;
          match_id: string;
          season_id: string;
          type: MatchEventType;
          team_id: string;
          player_id: string | null;
          assist_player_id: string | null;
          minute: number | null;
          is_penalty: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          match_id: string;
          season_id: string;
          type: MatchEventType;
          team_id: string;
          player_id?: string | null;
          assist_player_id?: string | null;
          minute?: number | null;
          is_penalty?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["match_events"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "match_events_match_id_fkey";
            columns: ["match_id"];
            isOneToOne: false;
            referencedRelation: "matches";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "match_events_season_id_fkey";
            columns: ["season_id"];
            isOneToOne: false;
            referencedRelation: "seasons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "match_events_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "match_events_player_id_fkey";
            columns: ["player_id"];
            isOneToOne: false;
            referencedRelation: "players";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "match_events_assist_player_id_fkey";
            columns: ["assist_player_id"];
            isOneToOne: false;
            referencedRelation: "players";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          role: ProfileRole;
          player_id: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          role?: ProfileRole;
          player_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "profiles_player_id_fkey";
            columns: ["player_id"];
            isOneToOne: true;
            referencedRelation: "players";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      v_standings: {
        Row: {
          season_id: string;
          team_id: string;
          played: number;
          won: number;
          drawn: number;
          lost: number;
          goals_for: number;
          goals_against: number;
          goal_difference: number;
          points: number;
        };
        Relationships: [
          {
            foreignKeyName: "matches_season_id_fkey";
            columns: ["season_id"];
            isOneToOne: false;
            referencedRelation: "seasons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "matches_home_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      v_team_stats_total: {
        Row: {
          team_id: string;
          played: number;
          won: number;
          drawn: number;
          lost: number;
          goals_for: number;
          goals_against: number;
          goal_difference: number;
          points: number;
        };
        Relationships: [
          {
            foreignKeyName: "matches_home_team_id_fkey";
            columns: ["team_id"];
            isOneToOne: false;
            referencedRelation: "teams";
            referencedColumns: ["id"];
          },
        ];
      };
      v_player_stats: {
        Row: {
          player_id: string;
          season_id: string;
          goals: number;
          own_goals: number;
          assists: number;
          yellow_cards: number;
          red_cards: number;
          matches_played: number;
        };
        Relationships: [
          {
            foreignKeyName: "match_events_player_id_fkey";
            columns: ["player_id"];
            isOneToOne: false;
            referencedRelation: "players";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "match_events_season_id_fkey";
            columns: ["season_id"];
            isOneToOne: false;
            referencedRelation: "seasons";
            referencedColumns: ["id"];
          },
        ];
      };
      v_player_stats_total: {
        Row: {
          player_id: string;
          goals: number;
          own_goals: number;
          assists: number;
          yellow_cards: number;
          red_cards: number;
          matches_played: number;
        };
        Relationships: [
          {
            foreignKeyName: "match_events_player_id_fkey";
            columns: ["player_id"];
            isOneToOne: false;
            referencedRelation: "players";
            referencedColumns: ["id"];
          },
        ];
      };
      v_goalkeeper_stats: {
        Row: {
          player_id: string;
          season_id: string;
          matches_as_goalkeeper: number;
          clean_sheets: number;
        };
        Relationships: [
          {
            foreignKeyName: "match_participants_player_id_fkey";
            columns: ["player_id"];
            isOneToOne: false;
            referencedRelation: "players";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "matches_season_id_fkey";
            columns: ["season_id"];
            isOneToOne: false;
            referencedRelation: "seasons";
            referencedColumns: ["id"];
          },
        ];
      };
      v_goalkeeper_stats_total: {
        Row: {
          player_id: string;
          matches_as_goalkeeper: number;
          clean_sheets: number;
        };
        Relationships: [
          {
            foreignKeyName: "match_participants_player_id_fkey";
            columns: ["player_id"];
            isOneToOne: false;
            referencedRelation: "players";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: Record<string, never>;
  };
}
