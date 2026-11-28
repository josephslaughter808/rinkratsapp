"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabaseClient";
import Link from "next/link";

export default function TeamPage() {
  const [player, setPlayer] = useState<any>(null);
  const [team, setTeam] = useState<any>(null);
  const [roster, setRoster] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setLoading(false);
        return;
      }


      // Load player profile
      const { data: playerData } = await supabase
        .from("players")
        .select("*")
        .eq("id", data.session.user.id)
        .single();

      setPlayer(playerData);

      if (!playerData?.team_id) {
        setLoading(false);
        return;
      }

      // Load team
      const { data: teamData } = await supabase
        .from("teams")
        .select("*")
        .eq("id", playerData.team_id)
        .single();

      setTeam(teamData);

      // Load roster
      const { data: rosterData } = await supabase
        .from("players")
        .select("*")
        .eq("team_id", playerData.team_id);

      setRoster(rosterData ?? []);

      setLoading(false);
    }

    load();
  }, []);

  if (loading) {
    return (
      <main className="center-screen">
        <p>Loading...</p>
      </main>
    );
  }

  if (!player?.team_id || !team) {
    return (
      <main style={{ padding: "2rem", textAlign: "center" }}>
        <h1>You are not on a team</h1>

        <p>Team registration is currently handled by your league.</p>
        <Link href="/dashboard">Back to the league schedule</Link>
      </main>
    );
  }

  return (
    <main style={{ padding: "2rem" }}>
      <h1 style={{ fontSize: "1.6rem", fontWeight: 700 }}>
        {team.name}
      </h1>

      <p className="opacity-70" style={{ marginTop: "0.25rem" }}>
        Your role: {player.role}
      </p>

      <h2 style={{ marginTop: "2rem", fontSize: "1.3rem", fontWeight: 700 }}>
        Roster
      </h2>

      {roster.map((p) => (
        <div
          key={p.id}
          style={{
            background: "var(--surface)",
            padding: "1rem",
            borderRadius: "var(--radius)",
            marginTop: "0.75rem",
          }}
        >
          <strong>{p.name}</strong> — #{p.number} ({p.position})
        </div>
      ))}
    </main>
  );
}
