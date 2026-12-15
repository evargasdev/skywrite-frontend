import { Card } from "flowbite-react";
import { usePlayerCredit } from "@/hooks/player/use-player-credit";
import { useToastMessage } from "@/hooks/shared/use-toast-message";
import { formatCurrency, toCents } from "@/hooks/shared/money";
import { ScreenSkeleton } from "./skeleton";
import { ScreenTitle } from "./profile-screen";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { ui } from "@/lib/ui";
import { CREDIT_TRANSACTION_LABELS } from "./api-types";

export function CreditScreen() {
  const {
    profile,
    transactions,
    total,
    offset,
    pageSize,
    isLoading,
    error,
    changePage,
    changePageSize,
  } = usePlayerCredit();
  useToastMessage(error);

  return (
    <div className={ui("screen-stack")}>
      <ScreenTitle title="Crédito" />

      <Card className={ui("pending-summary")}>
        <span className={ui("eyebrow")}>Saldo disponible</span>
        <strong>
          {formatCurrency(toCents(profile?.creditBalance ?? "0"))}
        </strong>
      </Card>

      <Card className={ui("section-card", "col-span-full")}>
        <section className="">
          <span className={ui("eyebrow")}>Movimientos recientes</span>
          {isLoading ? (
            <ScreenSkeleton rows={2} />
          ) : transactions.length === 0 ? (
            <p className={ui("empty-copy", "mt-3")}>
              Sin movimientos de crédito
            </p>
          ) : (
            <div className={ui("record-list", "mt-3")}>
              {transactions.map((transaction) => (
                <Card className={ui("section-card")} key={transaction.id}>
                  <div className={ui("record-card-heading")}>
                    <div>
                      <span className={ui("eyebrow")}>Movimiento</span>
                      <h2>{CREDIT_TRANSACTION_LABELS[transaction.type]}</h2>
                    </div>
                    <strong
                      className={
                        transaction.amount.startsWith("-")
                          ? "text-red-500"
                          : "text-emerald-500"
                      }
                    >
                      {formatCurrency(toCents(transaction.amount))}
                    </strong>
                  </div>
                  <p className={ui("record-date", "mt-0")}>
                    {new Intl.DateTimeFormat("es-MX", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(transaction.createdAt))}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </section>
      </Card>

          <PaginationControls
            currentPage={offset / pageSize}
            onPageChange={changePage}
            onPageSizeChange={changePageSize}
            pageCount={Math.ceil(total / pageSize)}
            pageSize={pageSize}
            startIndex={offset}
            totalItems={total}
            visibleCount={transactions.length}
          />
    </div>
  );
}
