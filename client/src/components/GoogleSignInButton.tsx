import { useEffect, useRef, useState } from "react";
import api from "../configs/api";

// Minimal typing for Google Identity Services (loaded from accounts.google.com)
interface GoogleId {
    initialize: (options: { client_id: string; callback: (response: { credential?: string }) => void; ux_mode?: "popup" }) => void;
    renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
}
declare global {
    interface Window {
        google?: { accounts: { id: GoogleId } };
    }
}

const SCRIPT_SRC = "https://accounts.google.com/gsi/client";
let scriptPromise: Promise<void> | null = null;
let clientIdPromise: Promise<string | null> | null = null;
// Google allows initialize() once per page, so the current button's callback is kept here.
let initializedFor: string | null = null;
let activeCallback: ((credential: string) => void) | null = null;

function loadGoogleScript(): Promise<void> {
    if (window.google?.accounts?.id) return Promise.resolve();
    scriptPromise ??= new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = SCRIPT_SRC;
        script.async = true;
        script.defer = true;
        script.onload = () => resolve();
        script.onerror = () => {
            scriptPromise = null;
            reject(new Error("Could not load Google sign-in"));
        };
        document.head.appendChild(script);
    });
    return scriptPromise;
}

// The client id comes from the server, so it is configured in one place (GOOGLE_CLIENT_ID).
function loadClientId(): Promise<string | null> {
    clientIdPromise ??= api
        .get<{ clientId: string | null }>("/api/auth/google/config")
        .then(({ data }) => data.clientId)
        .catch(() => {
            clientIdPromise = null;
            return null;
        });
    return clientIdPromise;
}

interface Props {
    onCredential: (credential: string) => void;
    text?: "signin_with" | "signup_with" | "continue_with";
}

// Renders Google's official button. Renders nothing if Google sign-in isn't configured.
export default function GoogleSignInButton({ onCredential, text = "continue_with" }: Props) {
    const containerRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        activeCallback = onCredential;
    }, [onCredential]);
    const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");

    useEffect(() => {
        let cancelled = false;
        (async () => {
            const clientId = await loadClientId();
            if (!clientId) {
                if (!cancelled) setStatus("unavailable");
                return;
            }
            try {
                await loadGoogleScript();
            } catch {
                if (!cancelled) setStatus("unavailable");
                return;
            }
            if (cancelled || !containerRef.current || !window.google) return;

            if (initializedFor !== clientId) {
                window.google.accounts.id.initialize({
                    client_id: clientId,
                    ux_mode: "popup",
                    callback: (response) => {
                        if (response.credential) activeCallback?.(response.credential);
                    },
                });
                initializedFor = clientId;
            }
            containerRef.current.replaceChildren();
            const width = Math.min(400, Math.max(220, containerRef.current.offsetWidth));
            window.google.accounts.id.renderButton(containerRef.current, {
                type: "standard",
                theme: "filled_black",
                size: "large",
                shape: "pill",
                text,
                logo_alignment: "center",
                width,
            });
            setStatus("ready");
        })();
        return () => {
            cancelled = true;
        };
    }, [text]);

    if (status === "unavailable") return null;

    return (
        <div className="relative flex h-11 w-full justify-center">
            {status === "loading" && <div className="absolute inset-0 animate-pulse rounded-full bg-white/10" />}
            <div ref={containerRef} className="flex w-full justify-center" />
        </div>
    );
}

// Lets the page hide the "or" divider when Google sign-in isn't available.
export function useGoogleAvailable(): boolean | null {
    const [available, setAvailable] = useState<boolean | null>(null);
    useEffect(() => {
        loadClientId().then(id => setAvailable(Boolean(id)));
    }, []);
    return available;
}
