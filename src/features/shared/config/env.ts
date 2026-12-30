const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL;

if (!configuredApiBaseUrl || typeof configuredApiBaseUrl !== "string") {
  throw new Error("VITE_API_BASE_URL is required");
}

const apiBaseUrl = configuredApiBaseUrl.trim().replace(/\/$/, "");

if (!/^https?:\/\//i.test(apiBaseUrl)) {
  throw new Error("VITE_API_BASE_URL must start with http:// or https://");
}

export const env = {
  apiBaseUrl,
} as const;
