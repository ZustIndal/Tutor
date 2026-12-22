import { API_CONFIG } from "@/config/env";
import { IBackendServices } from "@/services/contracts/tms.contract";
import { httpServices } from "@/services/adapters/http/http-services";
import { mockServices } from "@/services/adapters/mock/mock-services";

export const isApiMode = API_CONFIG.dataSource === "api";

/**
 * Active backend service layer.
 * Toggle `NEXT_PUBLIC_DATA_SOURCE=api` in `.env.local` to swap mock services for HTTP REST calls.
 */
export const services: IBackendServices = isApiMode ? httpServices : mockServices;

export * from "./contracts/auth.contract";
export * from "./contracts/tms.contract";
export * from "./http/api-client";
