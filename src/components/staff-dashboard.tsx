"use client";

import { Button } from "flowbite-react";
import type { SessionUser } from "@/lib/auth/types";
import { NavIcon, type NavIconName } from "@/components/player/nav-icon";
import { GamesScreen } from "@/components/staff/games-screen";
import { LeaderboardAdminScreen } from "@/components/staff/leaderboard-admin-screen";
import { PlayersScreen } from "@/components/staff/players-screen";
import { PreorderAdminScreen } from "@/components/staff/preorder-admin-screen";
import { TicketAdminScreen } from "@/components/staff/ticket-admin-screen";
import { useSignOut } from "@/hooks/auth/use-sign-out";
import { useSelectedTab } from "@/hooks/shared/use-selected-tab";
import { useToastMessage } from "@/hooks/shared/use-toast-message";
import { ui } from "@/lib/ui";

type StaffTabId = "players" | "games" | "points" | "preorders" | "tickets";

const staffTabs: { id: StaffTabId; label: string; icon: NavIconName }[] = [
  { id: "players", label: "Jugadores", icon: "players" },
  { id: "games", label: "Juegos", icon: "games" },
  { id: "points", label: "Puntos", icon: "points" },
  { id: "preorders", label: "Preventas", icon: "preorders" },
  { id: "tickets", label: "Tickets", icon: "tickets" },
];

export function StaffDashboard({ user }: { user: SessionUser }) {
  const [activeTab, setActiveTab] = useSelectedTab<StaffTabId>("players");
  const { error: signOutError, isSigningOut, signOut } = useSignOut();
  useToastMessage(signOutError);

  function renderScreen() {
    switch (activeTab) {
      case "games":
        return <GamesScreen />;
      case "points":
        return <LeaderboardAdminScreen />;
      case "preorders":
        return <PreorderAdminScreen />;
      case "tickets":
        return <TicketAdminScreen />;
      default:
        return <PlayersScreen />;
    }
  }

  return (
    <main className={ui("player-app", "overflow-x-hidden")}>
      <header className={ui("app-header")}>
        <div className={ui("brand-lockup")} aria-label="Skywrite">
          <span>Skywrite</span>
        </div>
        <div className={ui("staff-header-actions")}>
          <span className={ui("staff-user-email")}>{user.email}</span>
          <Button
            className={ui("header-button")}
            color="light"
            disabled={isSigningOut}
            onClick={signOut}
            size="sm"
          >
            {isSigningOut ? "Saliendo..." : "Salir"}
          </Button>
        </div>
      </header>

      <section className={ui("screen-content")} aria-live="polite">
        {renderScreen()}
      </section>

      <nav className={ui("bottom-navigation")} aria-label="Secciones de STAFF">
        {staffTabs.map((tab) => (
          <button
            aria-current={activeTab === tab.id ? "page" : undefined}
            className={ui("bottom-navigation-item")}
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            type="button"
          >
            <NavIcon name={tab.icon} />
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
    </main>
  );
}
