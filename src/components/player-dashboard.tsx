"use client";

import { Button } from "flowbite-react";
import type { SessionUser } from "@/lib/auth/types";
import { CreditScreen } from "@/components/player/credit-screen";
import { LeaderboardScreen } from "@/components/player/leaderboard-screen";
import { NavIcon, type TabId } from "@/components/player/nav-icon";
import { PreordersScreen } from "@/components/player/preorders-screen";
import { ProfileScreen } from "@/components/player/profile-screen";
import { TicketsScreen } from "@/components/player/tickets-screen";
import { useSignOut } from "@/hooks/auth/use-sign-out";
import { useSelectedTab } from "@/hooks/shared/use-selected-tab";
import { useToastMessage } from "@/hooks/shared/use-toast-message";
import { ui } from "@/lib/ui";

const tabs: { id: TabId; label: string }[] = [
  { id: "profile", label: "Perfil" },
  { id: "leaderboard", label: "Tabla de Puntos" },
  { id: "preorders", label: "Preventas" },
  { id: "credit", label: "Crédito" },
  { id: "tickets", label: "Tickets" },
];

export function PlayerDashboard({ user }: { user: SessionUser }) {
  const [activeTab, setActiveTab] = useSelectedTab<TabId>("profile");
  const { error: signOutError, isSigningOut, signOut } = useSignOut();
  useToastMessage(signOutError);

  function renderScreen() {
    switch (activeTab) {
      case "leaderboard":
        return <LeaderboardScreen />;
      case "preorders":
        return <PreordersScreen />;
      case "credit":
        return <CreditScreen />;
      case "tickets":
        return <TicketsScreen />;
      default:
        return <ProfileScreen user={user} />;
    }
  }

  return (
    <main className={ui("player-app", "overflow-x-hidden")}>
      <header className={ui("app-header")}>
        <div className={ui("brand-lockup")} aria-label="Skywrite">
          <span>Skywrite</span>
        </div>
        <Button
          className={ui("header-button")}
          color="light"
          disabled={isSigningOut}
          onClick={signOut}
          size="sm"
        >
          {isSigningOut ? "Saliendo..." : "Salir"}
        </Button>
      </header>

      <section className={ui("screen-content")} aria-live="polite">
        {renderScreen()}
      </section>

      <nav
        className={ui("bottom-navigation")}
        aria-label="Secciones de jugador"
      >
        {tabs.map((tab) => (
          <button
            aria-current={activeTab === tab.id ? "page" : undefined}
            className={ui("bottom-navigation-item")}
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            type="button"
          >
            <NavIcon name={tab.id} />
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
    </main>
  );
}
