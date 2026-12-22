export type DataSourceMode = "mock" | "api";

const rawMode = process.env.NEXT_PUBLIC_DATA_SOURCE;

export const API_CONFIG = {
  /**
   * Switch between local in-browser mock services ('mock') and a real backend ('api').
   * Set NEXT_PUBLIC_DATA_SOURCE=api in `.env.local` when connecting your backend.
   */
  dataSource: (rawMode === "api" ? "api" : "mock") as DataSourceMode,

  /**
   * Base URL of your standalone backend (e.g. ./backend on port 4000) or Next.js /api routes.
   */
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api",

  /** Request timeout in milliseconds for HTTP service calls */
  timeoutMs: 12_000,
} as const;
