"use client";

import { Badge, Card } from "flowbite-react";
import { QRCodeSVG } from "qrcode.react";
import type { SessionUser } from "@/lib/auth/types";
import { useProfile } from "@/hooks/player/use-profile";
import { useToastMessage } from "@/hooks/shared/use-toast-message";
import { ScreenSkeleton } from "./skeleton";
import { ui } from "@/lib/ui";
import { PaginationControls } from "@/components/shared/pagination-controls";

export function ProfileScreen({ user }: { user: SessionUser }) {
  const {
    profile,
    badges,
    badgesTotal,
    error,
  } = useProfile();
  useToastMessage(error);

  if (error) {
    return (
      <div className={ui("screen-stack")}>
        <ScreenTitle title="Perfil" />
      </div>
    );
  }
  if (!profile) return <ScreenSkeleton rows={3} />;

  return (
    <div className={ui("screen-stack")}>
      <ScreenTitle title="Perfil" />

      <Card className={ui("profile-summary-card")}>
        <div className={ui("profile-summary-content")}>
          <div className={ui("profile-identity")}>
            <span className={ui("eyebrow")}>Cuenta</span>
            <h2>{profile.name}</h2>
            <p>{user.email}</p>
            <p>{profile.phoneNumber}</p>
          </div>
          <div
            className={ui("profile-qr")}
            role="img"
            aria-label="Código QR de perfil"
          >
            <QRCodeSVG value={profile.qrToken} size={112} level="M" />
          </div>
        </div>
      </Card>

      <Card className={ui("stamp-card")}>
        <div className={ui("section-title-row")}>
          <div>
            <span className={ui("eyebrow")}>Sellos</span>
            <h2>Estampas actuales</h2>
          </div>
          <Badge className={ui("badge")} color="success">
            {profile.currentStamps}/10
          </Badge>
        </div>
        <div
          className={ui("stamp-grid")}
          aria-label={`${profile.currentStamps} de 10 estampas`}
        >
          {Array.from({ length: 10 }, (_, index) => (
            <span
              aria-label={
                index < profile.currentStamps
                  ? "Estampa sellada"
                  : "Estampa pendiente"
              }
              className={ui(
                "stamp-dot",
                index < profile.currentStamps && "stamp-dot-filled",
              )}
              key={index}
            >
              {index < profile.currentStamps ? "✓" : index + 1}
            </span>
          ))}
        </div>
        <p className={ui("subtle-copy")}>
          Tarjetas completadas: {profile.completedCards}
        </p>
      </Card>

      <Card className={ui("section-card")}>
        <div className={ui("section-title-row")}>
          <div>
            <span className={ui("eyebrow")}>Colección</span>
            <h2>Insignias</h2>
          </div>
          <Badge className={ui("badge")} color="gray">
            {badgesTotal}
          </Badge>
        </div>
        {badges.length === 0 ? (
          <p className={ui("empty-copy")}>Sin insignias</p>
        ) : (
          <div className={ui("badge-list")}>
            {badges.map(({ id, badge }) => (
              <article className={ui("badge-item")} key={id}>
                <span className={ui("badge-mark")} aria-hidden="true">
                  ✦
                </span>
                <div>
                  <h3>{badge.name}</h3>
                  {badge.description && <p>{badge.description}</p>}
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>

      {/* <Card className={ui("section-card")}>
        <div className={ui("section-title-row")}>
          <div>
            <span className={ui("eyebrow")}>Actividad</span>
            <h2>Sellos recientes</h2>
          </div>
        </div>
        {stampHistory.length === 0 ? (
          <p className={ui("empty-copy")}>Sin actividad</p>
        ) : (
          <ul className={ui("activity-list")}>
            {stampHistory.map((transaction) => (
              <li key={transaction.id}>
                <span>+{transaction.stampsAdded}</span>
                <span>{formatDate(transaction.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
        <PaginationControls
          currentPage={stampHistoryOffset / stampHistoryPageSize}
          onPageChange={changeStampHistoryPage}
          onPageSizeChange={changeStampHistoryPageSize}
          pageCount={Math.ceil(stampHistoryTotal / stampHistoryPageSize)}
          pageSize={stampHistoryPageSize}
          startIndex={stampHistoryOffset}
          totalItems={stampHistoryTotal}
          visibleCount={stampHistory.length}
        />
      </Card> */}
    </div>
  );
}

export function ScreenTitle({ title }: { title: string }) {
  return (
    <header className={ui("screen-title")}>
      <h1 className={ui("screen-title-heading")}>{title}</h1>
    </header>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}
