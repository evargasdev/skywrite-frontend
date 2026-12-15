import type {
  Game,
  LeaderboardEntry,
  PaginatedResponse,
  CreditTransaction,
  CreditTransactionType,
  PlayerBadge,
  PlayerProfile,
  PlayerTicket,
  Preorder,
  StampTransaction,
} from "@/components/player/api-types";

export type StaffPlayer = PlayerProfile & {
  user: { id: string; email: string };
};

export type StaffPlayerBadge = PlayerBadge & { badgeId: string };

export type StaffBadge = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
};

export type StaffGame = Game & { slug: string };

export type StaffPreorder = Preorder & {
  profile: StaffPlayer;
  game: { id: string; name: string } | null;
};

export type StaffTicket = PlayerTicket & {
  profile: Pick<StaffPlayer, "id" | "name" | "user">;
};

export type StaffLeaderboardEntry = LeaderboardEntry & {
  profileId: string;
  matchesPlayed: number;
};

export type StaffPlayerDetails = StaffPlayer & {
  stampHistory: StampTransaction[];
  badges: StaffPlayerBadge[];
};

export type { PaginatedResponse, PlayerBadge, StampTransaction };
export type { CreditTransaction, CreditTransactionType };
