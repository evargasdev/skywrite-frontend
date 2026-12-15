export type TabId = "profile" | "leaderboard" | "preorders" | "credit" | "tickets";
export type NavIconName = TabId | "players" | "games" | "points";

const paths: Record<NavIconName, string> = {
  profile: "M20 21a8 8 0 0 0-16 0m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  leaderboard: "M8 21h8m-4-4v4m-7-8h14M5 4h14v9H5zM9 8h6",
  preorders: "M3 7h18l-2 13H5L3 7Zm0 0 2-4h14l2 4M9 11v5m6-5v5",
  credit: "M3 6h18v13H3zM3 10h18m-14 5h4",
  tickets: "M4 5h16v14H4zM8 9h8m-8 4h5m-5 3h7",
  players: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm12 10v-2a4 4 0 0 0-3-3.87m-3-11.13a4 4 0 0 1 0 7.75",
  games: "m12 2 3 6 7 .9-5 4.9 1.2 7L12 17.5 5.8 21 7 13.8 2 8.9 9 8z",
  points: "M4 19V5m0 14h16m-12-5 4-4 3 2 4-6",
};

export function NavIcon({ name }: { name: NavIconName }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="21"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
      width="21"
    >
      <path d={paths[name]} />
    </svg>
  );
}
