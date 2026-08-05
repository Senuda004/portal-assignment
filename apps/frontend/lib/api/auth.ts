import apiClient from "./client";
import type { AuthResponse, LoginDto } from "../types/auth";
import Cookies from "js-cookie";
import { TOKEN_KEY } from "./client";

export async function login(dto: LoginDto): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", dto);
  Cookies.set(TOKEN_KEY, data.access_token, { expires: 7, sameSite: "lax" });
  return data;
}

export function logout() {
  Cookies.remove(TOKEN_KEY);
  window.location.href = "/login";
}

export function getStoredUser(): AuthResponse["user"] | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem("dealport_user");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}
