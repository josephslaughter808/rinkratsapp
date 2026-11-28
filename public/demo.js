const games = [
  { date: "Dec 2 · 7:30 p.m.", home: "Glacier Owls", away: "Iron Pines", rink: "North Rink" },
  { date: "Dec 4 · 8:15 p.m.", home: "Harbor Foxes", away: "Glacier Owls", rink: "East Rink" },
  { date: "Dec 6 · 6:00 p.m.", home: "Iron Pines", away: "Harbor Foxes", rink: "North Rink" },
];

const players = [
  { name: "Riley Frost", team: "Glacier Owls", goals: 9, assists: 7 },
  { name: "Casey Reed", team: "Iron Pines", goals: 6, assists: 8 },
  { name: "Jordan Pike", team: "Harbor Foxes", goals: 7, assists: 4 },
  { name: "Avery Moss", team: "Glacier Owls", goals: 4, assists: 6 },
];

const teamSelect = document.querySelector("#team");
const storageKey = "pucklytics-demo-team";

function renderDemo(team) {
  const schedule = games.filter((game) => !team || game.home === team || game.away === team);
  const standings = players
    .filter((player) => !team || player.team === team)
    .sort((a, b) => (b.goals + b.assists) - (a.goals + a.assists));

  // These templates only render the fictional constants above.
  document.querySelector("#games").innerHTML = schedule.map((game) => `
    <li><strong>${game.away} at ${game.home}</strong><span>${game.date} · ${game.rink}</span></li>
  `).join("");
  document.querySelector("#players").innerHTML = standings.map((player) => `
    <tr><th scope="row">${player.name}<small>${player.team}</small></th>
    <td>${player.goals}</td><td>${player.assists}</td><td>${player.goals + player.assists}</td></tr>
  `).join("");
  document.querySelector("#results-status").textContent =
    `Showing ${schedule.length} games and ${standings.length} players for ${team || "all teams"}.`;
}

try {
  const savedTeam = localStorage.getItem(storageKey);
  if (Array.from(teamSelect.options).some((option) => option.value === savedTeam)) {
    teamSelect.value = savedTeam;
  }
} catch {
  // Filtering still works when the browser blocks storage.
}

teamSelect.addEventListener("change", () => {
  renderDemo(teamSelect.value);
  try {
    localStorage.setItem(storageKey, teamSelect.value);
  } catch {
    // The selection applies for this visit.
  }
});

renderDemo(teamSelect.value);
