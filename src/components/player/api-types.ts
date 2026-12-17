export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  offset: number;
  limit: number;
}

export interface PlayerProfile {
  id: string;
  name: string;
  phoneNumber: string;
  qrToken: string;
  currentStamps: number;
  completedCards: number;
  creditBalance?: string;
}

export type CreditTransactionType =
  | "TOURNAMENT_PRIZE"
  | "TRADE_IN"
  | "STORE_PURCHASE"
  | "PREORDER_PAYMENT"
  | "REFUND"
  | "MANUAL_ADJUSTMENT";

export const CREDIT_TRANSACTION_LABELS: Record<CreditTransactionType, string> =
  {
    TOURNAMENT_PRIZE: "Premio de torneo",
    TRADE_IN: "Intercambio",
    STORE_PURCHASE: "Compra en tienda",
    PREORDER_PAYMENT: "Pago de preventa",
    REFUND: "Reembolso",
    MANUAL_ADJUSTMENT: "Ajuste manual",
  };

export interface CreditTransaction {
  id: string;
  profileId: string;
  staffId: string | null;
  preorderId: string | null;
  type: CreditTransactionType;
  amount: string;
  balanceAfter: string;
  notes: string | null;
  createdAt: string;
}

export interface StampTransaction {
  id: string;
  stampsAdded: number;
  notes: string | null;
  createdAt: string;
}

export interface PlayerBadge {
  id: string;
  badge: {
    id: string;
    slug: string;
    name: string;
    description: string;
  };
}

export interface Game {
  id: string;
  name: string;
  isActive: boolean;
}

export interface LeaderboardEntry {
  id: string;
  gameId: string;
  season: string;
  points: number;
  matchesPlayed: number;
  profile: {
    id: string;
    name: string;
  };
  position: number;
}

export interface Preorder {
  id: string;
  productName: string;
  totalAmount: string;
  paidAmount: string;
  status: "RESERVED" | "PARTIAL" | "PAID" | "DELIVERED" | "CANCELLED";
  createdAt: string;
}

export interface PlayerTicket {
  id: string;
  category: "GENERAL" | "CARD_REQUEST" | "PREORDER";
  subject: string;
  description: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  adminReply: string | null;
  createdAt: string;
}
