export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8001";

export const API_VERSION = "/api/v1";
export const API_URL = `${API_BASE_URL}${API_VERSION}`;

export const APP_NAME = "Gerenciador de Tarefas V2";
export const APP_VERSION = "2.0.0";

export const STORAGE_KEYS = {
  accessToken: "access_token",
  user: "user",
  ui: "ui-storage",
} as const;
