/** What the demo player plays. Invented songs, so that no real artist's work is used. */
export const TRACKS = [
  { title: "Wet Cement", artist: "The Stairwells", ms: 187_000, from: "#ff7a45", to: "#c2255c", accent: "#ff9c73" },
  { title: "Slow Ferry", artist: "Paper Harbour", ms: 214_000, from: "#2f9e8f", to: "#1b4f8f", accent: "#6fdccb" },
  { title: "Last Jeep Home", artist: "Demo Artist", ms: 203_000, from: "#ffc53d", to: "#d4541b", accent: "#ffd166" },
];

export const coverOf = ({ from, to }: { from: string; to: string }) =>
  `radial-gradient(circle, #ffffff40 0 28%, transparent 29%), linear-gradient(135deg, ${from}, ${to})`;
