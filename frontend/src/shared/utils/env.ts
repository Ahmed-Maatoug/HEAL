/**
 * Environment variable utilities with validation
 */

export function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export function getEnvVarOptional(
  key: string,
  defaultValue?: string
): string | undefined {
  return process.env[key] || defaultValue;
}

export const env = {
  // Backend origin (e.g., http://localhost:3000 or https://api.medapp.com)
  apiUrl: getEnvVar("NEXT_PUBLIC_API_URL"),
  sentryDsn: getEnvVarOptional("NEXT_PUBLIC_SENTRY_DSN"),
  sentryOrg: getEnvVarOptional("SENTRY_ORG"),
  sentryProject: getEnvVarOptional("SENTRY_PROJECT"),
  nodeEnv: getEnvVar("NODE_ENV", "development") as
    | "development"
    | "production"
    | "test",
  isDevelopment: process.env.NODE_ENV === "development",
  isProduction: process.env.NODE_ENV === "production",
  isTest: process.env.NODE_ENV === "test",
};
