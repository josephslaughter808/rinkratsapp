import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "References | Pucklytics",
  description: "Credits for the league records, fonts, avatars, and game film used in Pucklytics.",
};

export default function ReferencesPage() {
  return (
    <main className="page-shell">
      <h1>References</h1>
      <ul>
        <li>League schedules, rosters, and statistics come from the records maintained in Pucklytics for Peaks Rookie and Rink Rats.</li>
        <li>Oswald and Source Sans 3 are distributed through <a className="text-link" href="https://fonts.google.com/">Google Fonts</a>.</li>
        <li>Some existing draft avatars use the <a className="text-link" href="https://www.dicebear.com/styles/adventurer-neutral/">DiceBear Adventurer Neutral style</a>.</li>
        <li>Game film is supplied by league contributors. Where available, the Film Room links to or embeds the original YouTube video.</li>
      </ul>
      <p><Link className="text-link" href="/dashboard">Back to Pucklytics</Link></p>
    </main>
  );
}
