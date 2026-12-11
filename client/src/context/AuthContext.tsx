import { createContext, useContext, useEffect, useState } from "react";
import type { IUser } from "../../assets/assets";
import api from "../configs/api";
import toast from "react-hot-toast";

interface AuthContextProps {
    // true until the first session check (/api/auth/verify) has finished
    authLoading: boolean;
    isLoggedIn: boolean;
    setIsLoggedIn: (isLoggedIn: boolean) => void;
    user: IUser | null;
    setUser: (user: IUser | null) => void;
    // Each resolves to the logged-in user on success, or null on failure (an error toast is shown).
    signUp: (data: { name: string; email: string; password: string }) => Promise<IUser | null>;
    login: (data: { email: string; password: string }) => Promise<IUser | null>;
    loginWithGoogle: (credential: string) => Promise<IUser | null>;
    logout: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextProps>({
    authLoading: true,
    isLoggedIn: false,
    setIsLoggedIn: () => {},
    user: null,
    setUser: () => {},
    signUp: async () => null,
    login: async () => null,
    loginWithGoogle: async () => null,
    logout: async () => false,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<IUser | null>(null);
    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
    const [authLoading, setAuthLoading] = useState<boolean>(true);

    const applyUser = (next: IUser) => {
        setUser(next);
        setIsLoggedIn(true);
        return next;
    };

    const signUp = async ({ name, email, password }: { name: string; email: string; password: string }) => {
        try {
            const { data } = await api.post("/api/auth/register", { name, email, password });
            return data.user ? applyUser(data.user as IUser) : null;
        } catch (error: any) {
            console.log(error);
            toast.error(error?.response?.data?.message || "Sign up failed");
            return null;
        }
    };

    const login = async ({ email, password }: { email: string; password: string }) => {
        try {
            const { data } = await api.post("/api/auth/login", { email, password });
            return data.user ? applyUser(data.user as IUser) : null;
        } catch (error: any) {
            console.log(error);
            toast.error(error?.response?.data?.message || "Login failed");
            return null;
        }
    };

    // credential = the ID token from Google's "Sign in with Google" button
    const loginWithGoogle = async (credential: string) => {
        try {
            const { data } = await api.post("/api/auth/google", { credential });
            return data.user ? applyUser(data.user as IUser) : null;
        } catch (error: any) {
            console.log(error);
            toast.error(error?.response?.data?.message || "Google sign-in failed");
            return null;
        }
    };

    const logout = async () => {
        try {
            await api.post("/api/auth/logout");
            setUser(null);
            setIsLoggedIn(false);
            toast.success("You've been logged out");
            return true;
        } catch (error: any) {
            console.log(error);
            toast.error(error?.response?.data?.message || "Logout failed");
            return false;
        }
    };

    const fetchUser = async () => {
        try {
            const { data } = await api.get("/api/auth/verify");
            if (data.user) applyUser(data.user as IUser);
        } catch {
            // 401 just means "not logged in"
        } finally {
            setAuthLoading(false);
        }
    };

    useEffect(() => {
        fetchUser();
    }, []);

    const value = { authLoading, user, setUser, isLoggedIn, setIsLoggedIn, signUp, login, loginWithGoogle, logout };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);