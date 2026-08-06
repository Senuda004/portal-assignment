// Auth API functions called by the frontend login page.
// The JWT is stored in a cookie so Next.js middleware can read it for route protection.

import apiClient from "./client";
import type { AuthResponse, LoginDto } from "../types/auth";
import Cookies from "js-cookie";
import { TOKEN_KEY } from "./client";

export async function login(dto: LoginDto): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", dto);
  // Store the token in a cookie for 7 days — middleware reads it to guard protected routes
  Cookies.set(TOKEN_KEY, data.access_token, { expires: 7, sameSite: "lax" });
  return data;
}

export function logout() {
  Cookies.remove(TOKEN_KEY);
  window.location.href = "/login"; // Hard redirect clears all client-side state
}

// Reads the logged-in user's info from localStorage (saved after login).
// Returns null on the server side or if nothing is stored.
export function getStoredUser(): AuthResponse["user"] | null {
  if (typeof window === "undefined") return null; // Prevents errors during Next.js SSR
  try {
    const stored = localStorage.getItem("dealport_user");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}
