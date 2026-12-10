import { OAuth2Client } from "google-auth-library";

// "Sign in with Google" is optional: without GOOGLE_CLIENT_ID the button is hidden
// and POST /api/auth/google answers 503.
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID?.trim() || "";

export const googleClient: OAuth2Client | null = GOOGLE_CLIENT_ID ? new OAuth2Client(GOOGLE_CLIENT_ID) : null;

console.log(googleClient ? "Google sign-in enabled" : "Google sign-in disabled (GOOGLE_CLIENT_ID not set)");
