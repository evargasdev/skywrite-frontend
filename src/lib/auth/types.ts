export const USER_ROLES = ["PLAYER", "STAFF"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface AppSession {
  user: SessionUser;
  accessToken: string;
  refreshToken: string;
}
