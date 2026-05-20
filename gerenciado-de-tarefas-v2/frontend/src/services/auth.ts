import type {
    AuthResponse,
    UserCreate,
    UserLogin,
    UserResponse,
} from "../types/auth";
import { api } from "./api";

export function register(user: UserCreate) {
  return api.post("/auth/register", user);
}

export async function login(credentials: UserLogin) {
  const response = await api.post<AuthResponse>("/auth/login", credentials);
  return response.data;
}

export async function getCurrentUser() {
  const response = await api.get<UserResponse>("/auth/me");
  return response.data;
}
