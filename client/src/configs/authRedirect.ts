// Helpers for sending people to the login page and back to where they were.

// Only same-site paths are allowed as a redirect target (blocks open redirects like //evil.com).
export function safeRedirect(value: string | null | undefined, fallback = "/"): string {
    if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
    return value;
}

// /login?mode=signup&redirect=/generate
export function loginPath(redirect?: string, mode?: "signup"): string {
    const params = new URLSearchParams();
    if (mode) params.set("mode", mode);
    if (redirect && redirect !== "/" && !redirect.startsWith("/login")) params.set("redirect", redirect);
    const query = params.toString();
    return query ? `/login?${query}` : "/login";
}
