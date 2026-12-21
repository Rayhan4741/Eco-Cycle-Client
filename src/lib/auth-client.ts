import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const AUTH_BASE_URL =
  process.env.NEXT_PUBLIC_AUTH_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL: AUTH_BASE_URL,
  plugins: [jwtClient()],
});
