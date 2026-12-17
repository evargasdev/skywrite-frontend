import "server-only";
import { createHash } from "node:crypto";
import { backendRequest } from "./client";
import type { UserRole } from "@/lib/auth/types";

const refreshRequests = new Map<string, Promise<RefreshResponse>>();

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    role: UserRole;
  };
  accessToken: string;
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

export function loginWithBackend(email: string, password: string) {
  return backendRequest<LoginResponse>("auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

export function registerWithBackend(
  name: string,
  phoneNumber: string,
  email: string,
  password: string,
) {
  return backendRequest<LoginResponse>("auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name, phoneNumber, email, password }),
  });
}

export async function refreshWithBackend(refreshToken: string) {
  const key = createHash("sha256").update(refreshToken).digest("hex");
  const existingRequest = refreshRequests.get(key);
  if (existingRequest) return existingRequest;

  const request = backendRequest<RefreshResponse>("auth/refresh", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  refreshRequests.set(key, request);

  try {
    return await request;
  } finally {
    if (refreshRequests.get(key) === request) refreshRequests.delete(key);
  }
}

export function logoutWithBackend(refreshToken: string) {
  return backendRequest<{ success: boolean }>("auth/logout", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
}
