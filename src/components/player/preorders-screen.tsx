"use client";

import { Badge, Card } from "flowbite-react";
import { ScreenSkeleton } from "./skeleton";
import { ScreenTitle } from "./profile-screen";
import { formatCurrency, usePreorders } from "@/hooks/player/use-preorders";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { useToastMessage } from "@/hooks/shared/use-toast-message";
import { ui } from "@/lib/ui";

export function PreordersScreen() {
  const {
    preorders,
    preorderRows,
    pendingCents,
    total,
    offset,
    pageSize,
    changePage,
    changePageSize,
    error,
  } = usePreorders();
  useToastMessage(error);

  if (error) {
    return (
      <div className={ui("screen-stack")}>
        <ScreenTitle title="Preventas" />
      </div>
    );
  }
  if (!preorders) return <ScreenSkeleton rows={3} />;

  return (
    <div className={ui("screen-stack")}>
      <ScreenTitle title="Preventas" />

      <Card className={ui("pending-summary")}>
        <span className={ui("eyebrow")}>Monto pendiente por liquidar</span>
        <strong>{formatCurrency(pendingCents)}</strong>
      </Card>

      {preorders.length === 0 ? (
        <Card className={ui("empty-card", "xl:col-span-2")}>
          <p className={ui("empty-copy")}>Sin preventas</p>
        </Card>
      ) : (
        <div className={ui("record-list", "xl:col-span-2")}>
          {preorderRows.map((preorder) => (
            <Card className={ui("section-card")} key={preorder.id}>
              <div className={ui("record-card-heading")}>
                <div>
                  <span className={ui("eyebrow")}>Producto</span>
                  <h2>{preorder.productName}</h2>
                </div>
                <Badge className={ui("badge")} color={preorder.statusColor}>
                  {preorder.statusLabel}
                </Badge>
              </div>
              <dl className={ui("amount-details")}>
                <div>
                  <dt>Total</dt>
                  <dd>{formatCurrency(preorder.totalCents)}</dd>
                </div>
                <div>
                  <dt>Pagado</dt>
                  <dd>{formatCurrency(preorder.paidCents)}</dd>
                </div>
                <div>
                  <dt>Pendiente</dt>
                  <dd>{formatCurrency(preorder.pendingCents)}</dd>
                </div>
              </dl>
              <p className={ui("record-date")}>{preorder.createdAtLabel}</p>
            </Card>
          ))}
        </div>
      )}
      <PaginationControls
        currentPage={offset / pageSize}
        onPageChange={changePage}
        onPageSizeChange={changePageSize}
        pageCount={Math.ceil(total / pageSize)}
        pageSize={pageSize}
        startIndex={offset}
        totalItems={total}
        visibleCount={preorderRows.length}
      />
    </div>
  );
}
