import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { PlayerDashboard } from "@/components/player-dashboard";
import { StaffDashboard } from "@/components/staff-dashboard";
import { getSession } from "@/lib/auth/session.server";
import { ui } from "@/lib/ui";

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className={ui("page-loading")}>
          <span className={ui("loading-mark")} />
        </main>
      }
    >
      <SessionGate />
    </Suspense>
  );
}

async function SessionGate() {
  const session = await getSession();
  if (!session) return <LoginForm />;
  if (session.user.role === "STAFF")
    return <StaffDashboard user={session.user} />;
  return <PlayerDashboard user={session.user} />;
}
