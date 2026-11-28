"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export type SelectedTeam = {
  id: string;
  name: string;
  teamLogo: string | null;
  leagueId: string | null;
  player_id: string;
  role?: string | null;
};

type TeamContextType = {
  selectedTeam: SelectedTeam | null;
  setSelectedTeam: (team: SelectedTeam | null) => void;
};

const TeamContext = createContext<TeamContextType | undefined>(undefined);

export function TeamProvider({ children }: { children: React.ReactNode }) {
  const [selectedTeam, setSelectedTeam] = useState<SelectedTeam | null>(null);
  const [defaultTeam, setDefaultTeam] = useState<SelectedTeam | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const { data: team } = await supabase
        .from("teams")
        .select("id, name, logo_url, league_id")
        .ilike("name", "Bison")
        .maybeSingle();

      if (active && team) {
        setDefaultTeam({
          id: team.id,
          name: team.name,
          teamLogo: team.logo_url,
          leagueId: team.league_id,
          player_id: "",
        });
      }
    })();

    return () => { active = false; };
  }, []);

  return (
    <TeamContext.Provider value={{ selectedTeam: selectedTeam ?? defaultTeam, setSelectedTeam }}>
      {children}
    </TeamContext.Provider>
  );
}

export function useTeam() {
  const context = useContext(TeamContext);
  if (!context) {
    throw new Error("useTeam must be used inside a <TeamProvider>");
  }
  return context;
}
