/**
 * Shared Axios client for the web app. Auth and other API modules call `requestJson` from here.
 */
import axios, { type AxiosRequestConfig, isAxiosError } from "axios";

import { getAccessToken } from "@/lib/auth/session";
import { getApiBaseUrl } from "@/lib/api/config";
import { API_REQUEST_TIMEOUT_MS } from "@/lib/api/api-client.constants";
import { ApiError, readApiErrorMessageFromStatus } from "@/lib/api/errors";

const baseURL = getApiBaseUrl();

export const apiClient = axios.create({
  ...(baseURL ? { baseURL } : {}),
  headers: {
    Accept: "application/json",
  },
  timeout: API_REQUEST_TIMEOUT_MS,
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (isAxiosError(error)) {
      if (error.code === "ERR_CANCELED") {
        throw error;
      }
      const status = error.response?.status ?? 0;
      const data = error.response?.data;
      const message = readApiErrorMessageFromStatus(status, data);
      throw new ApiError(message, status, data);
    }
    throw error;
  },
);

export type RequestJsonOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  headers?: AxiosRequestConfig["headers"];
};

export async function requestJson<T>(
  path: string,
  options: RequestJsonOptions = {},
): Promise<T> {
  const { method = "GET", body, signal, headers } = options;

  const response = await apiClient.request<T>({
    url: path,
    method,
    data: body,
    signal,
    headers,
  });

  return response.data;
}