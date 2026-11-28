"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { SelectedTeam, useTeam } from "@/context/TeamContext";

type PlayerCard = {
  name: string | null;
  number: number | null;
  position: string | null;
  profile_pic_url: string | null;
};

type MembershipRow = {
  player_id: string | null;
  role: string | null;
  teams:
    | {
        id: string;
        name: string;
        logo_url: string | null;
        league_id: string | null;
      }
    | {
        id: string;
        name: string;
        logo_url: string | null;
        league_id: string | null;
      }[]
    | null;
};

type MappedTeam = {
  id: string;
  name: string;
  teamLogo: string | null;
  leagueId: string | null;
  player_id: string;
  role: string | null;
};

export default function TeamSwitcher() {
  const { selectedTeam, setSelectedTeam } = useTeam();

  const [teams, setTeams] = useState<SelectedTeam[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [player, setPlayer] = useState<PlayerCard | null>(null);

  useEffect(() => {
    async function loadTeams() {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData?.session?.user;

      if (!user) {
        setLoading(false);
        return;
      }

      setUserId(user.id);

      const { data: memberships, error } = await supabase
        .from("player_teams")
        .select(`
          player_id,
          role,
          teams:team_id (
            id,
            name,
            logo_url,
            league_id
          )
        `)
        .eq("user_id", user.id);

      if (error) {
        console.error("Team load error:", error);
        setLoading(false);
        return;
      }

      if (!memberships || memberships.length === 0) {
        setTeams([]);
        setLoading(false);
        return;
      }

      const mappedTeams = (memberships as MembershipRow[])
        .map((row) => {
          const team = Array.isArray(row.teams) ? row.teams[0] : row.teams;

          if (!team?.id || !row.player_id) {
            return null;
          }

          return {
            id: team.id,
            name: team.name,
            teamLogo: team.logo_url ?? null,
            leagueId: team.league_id ?? null,
            player_id: row.player_id,
            role: row.role,
          };
        })
        .filter((team): team is MappedTeam => team !== null);

      setTeams(mappedTeams);

      const bisonMembership = mappedTeams.find((team) => team.name.toLowerCase() === "bison");
      if (bisonMembership && !selectedTeam?.player_id) {
        setSelectedTeam(bisonMembership);
      }
      setLoading(false);
    }

    loadTeams();
  }, [selectedTeam, setSelectedTeam]);

  const loadPlayerCard = useCallback(async () => {
    if (!selectedTeam || !userId) {
      setPlayer(null);
      return;
    }

    const { data: profileRow } = await supabase
      .from("players")
      .select("profile_pic_url")
      .eq("user_id", userId)
      .not("profile_pic_url", "is", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: selectedPlayerRow } = await supabase
      .from("players")
      .select("name, number, position")
      .eq("id", selectedTeam.player_id)
      .maybeSingle();

    setPlayer({
      name: selectedPlayerRow?.name ?? null,
      number: selectedPlayerRow?.number ?? null,
      position: selectedPlayerRow?.position ?? null,
      profile_pic_url: profileRow?.profile_pic_url ?? null,
    });
  }, [selectedTeam, userId]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadPlayerCard();
    });
  }, [loadPlayerCard]);

  useEffect(() => {
    const refreshPlayerCard = () => {
      void loadPlayerCard();
    };

    const handleProfilePhotoUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<string>;

      if (customEvent.detail) {
        setPlayer((current) =>
          current
            ? {
                ...current,
                profile_pic_url: customEvent.detail,
              }
            : current
        );
      }

      void loadPlayerCard();
    };

    const handleProfileRefresh = () => {
      void loadPlayerCard();
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        void loadPlayerCard();
      }
    };

    window.addEventListener(
      "pucklytics-profile-photo-updated",
      handleProfilePhotoUpdate as EventListener
    );
    window.addEventListener("pucklytics-player-profile-updated", handleProfileRefresh);
    window.addEventListener("focus", refreshPlayerCard);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener(
        "pucklytics-profile-photo-updated",
        handleProfilePhotoUpdate as EventListener
      );
      window.removeEventListener("pucklytics-player-profile-updated", handleProfileRefresh);
      window.removeEventListener("focus", refreshPlayerCard);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loadPlayerCard]);

  if (loading || !selectedTeam || !player) {
    return (
      <div
        style={{
          height: "60px",
          background: "#0A1A2F",
          borderRadius: "6px",
        }}
      >
        {!loading && selectedTeam && (
          <label>
            Team{" "}
            <select value={selectedTeam.id} onChange={(event) => {
              const team = teams.find(({ id }) => id === event.target.value);
              if (team) setSelectedTeam(team);
            }}>
              <option value={selectedTeam.id}>{selectedTeam.name}</option>
              {teams.filter(({ id }) => id !== selectedTeam.id).map(({ id, name }) => (
                <option key={id} value={id}>{name}</option>
              ))}
            </select>
          </label>
        )}
      </div>
    );
  }

  const handleSelect = (team: SelectedTeam) => {
    setSelectedTeam(team);
    setOpen(false);
  };

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <div
        onClick={() => setOpen(!open)}
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#0A1A2F",
          padding: "0.45rem 0.9rem 0.55rem",
          borderRadius: "6px",
          cursor: "pointer",
          userSelect: "none",
          minHeight: "66px",
          overflow: "visible",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            minWidth: 0,
          }}
        >
          <img
            src={player.profile_pic_url || "https://via.placeholder.com/60?text=?"}
            alt="Profile"
            style={{
              width: "54px",
              height: "54px",
              borderRadius: "50%",
              objectFit: "cover",
              flexShrink: 0,
            }}
          />
        </div>

        <div
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            display: "grid",
            justifyItems: "center",
            gap: "0.2rem",
            pointerEvents: "none",
            top: "0.35rem",
            width: "calc(100% - 136px)",
            textAlign: "center",
          }}
        >
          <div style={playerIdentityRowStyle}>
            <span style={{ fontSize: "0.92rem", fontWeight: 700 }}>
              {player.name || "Player"}
            </span>
            <span style={{ color: "#fdba74", fontWeight: 700 }}>
              #{player.number ?? "--"}
            </span>
            <span style={positionPillStyle(player.position ?? "--")}>
              {player.position ?? "--"}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
            <span style={{ fontSize: "1.1rem", fontWeight: 700 }}>
              {selectedTeam.name}
            </span>

            <span
              style={{
                fontSize: "0.9rem",
                transform: open ? "rotate(180deg)" : "rotate(0deg)",
                transition: "0.2s",
                opacity: 0.8,
              }}
            >
              ▼
            </span>
          </div>
        </div>

        <div
          style={{
            minWidth: "40px",
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
          }}
        >
          <img
            src={selectedTeam.teamLogo || "https://via.placeholder.com/60?text=Team"}
            alt="league logo"
            style={{
              width: "54px",
              height: "54px",
              borderRadius: "50%",
              objectFit: "cover",
            }}
          />
        </div>
      </div>

      {/* DROPDOWN */}
      {open && (
        <div
          style={{
            position: "absolute",
            top: "4.3rem",
            left: 0,
            width: "100%",
            background: "#0F213A",
            border: "1px solid #1f2937",
            borderRadius: "6px",
            overflow: "hidden",
            zIndex: 1000,
          }}
        >
          {teams.map((team) => (
            <div
              key={team.id}
              onClick={() => handleSelect(team)}
              style={{
                padding: "0.75rem 1rem",
                cursor: "pointer",
                background:
                  selectedTeam.id === team.id ? "#1A2F4D" : "transparent",
              }}
            >
              {team.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const playerIdentityRowStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.35rem",
  whiteSpace: "nowrap",
  maxWidth: "100%",
  overflow: "hidden",
  textOverflow: "ellipsis",
};

function positionPillStyle(position: string): React.CSSProperties {
  const normalized = position.toUpperCase();
  let background = "#ffffff";

  if (normalized === "C") background = "#facc15";
  else if (normalized === "LW" || normalized === "RW" || normalized === "W")
    background = "#60a5fa";
  else if (normalized.includes("D")) background = "#f87171";

  return {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "34px",
    padding: "0.18rem 0.45rem",
    borderRadius: "999px",
    background,
    color: "#050b14",
    fontSize: "0.72rem",
    fontWeight: 800,
    letterSpacing: "0.04em",
  };
}
