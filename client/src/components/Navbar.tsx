import { CreditCardIcon, LogOutIcon, MenuIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { motion } from "motion/react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginPath } from "../configs/authRedirect";
import { useAuth } from "../context/AuthContext";
import logo from "../../public/logo.svg";
export default function Navbar() {
    const { authLoading, isLoggedIn, user, logout } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    const navigate = useNavigate();
    const { pathname } = useLocation();
    // Come back to the current page after logging in
    const loginHref = loginPath(pathname);
    const signupHref = loginPath(pathname, "signup");

    const handleLogout = async () => {
        if (await logout()) navigate("/");
    };

    return (
        <>
            <motion.nav
                className="fixed top-0 z-50 flex items-center justify-between w-full py-4 px-6 md:px-16 lg:px-24 xl:px-32 backdrop-blur"
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1 }}
            >
                <Link to="/">
                    <img src={logo} alt="logo" className="h-8.5 w-auto" />
                </Link>

                <div className="hidden md:flex items-center gap-8 transition duration-500">
                    <Link to="/" className="hover:text-pink-300 transition">Home</Link>
                    <Link to="/generate" className="hover:text-pink-300 transition">Generate</Link>
                    {isLoggedIn ? (
                        <Link to="/my-generation" className="hover:text-pink-300 transition">My Generations</Link>
                    ) : (
                        <Link to="/about" className="hover:text-pink-300 transition">About</Link>
                    )}
                    <Link to="/contact" className="hover:text-pink-300 transition">Contact us</Link>
                </div>

                <div className="flex items-center gap-2">
                    {authLoading ? (
                        <div className="size-9 rounded-full bg-white/10 animate-pulse" aria-hidden="true" />
                    ) : isLoggedIn ? (
                        <div className="relative group">
                            <button
                                aria-label="Account menu"
                                className="flex items-center justify-center rounded-full size-9 bg-gradient-to-br from-pink-500 to-pink-700 text-sm font-medium ring-2 ring-white/10 group-hover:ring-pink-400/50 transition"
                            >
                                {user?.name?.charAt(0).toUpperCase()}
                            </button>
                            <div className="absolute top-full right-0 pt-3 invisible opacity-0 -translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition duration-200">
                                <div className="w-56 overflow-hidden rounded-xl border border-white/10 bg-zinc-900/95 backdrop-blur shadow-xl shadow-black/40">
                                    <div className="px-4 py-3 border-b border-white/10">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${user?.plan && user.plan !== "free" ? "bg-pink-600 text-white" : "bg-white/10 text-zinc-300"}`}>
                                                {user?.plan ?? "free"}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-400 truncate">{user?.email}</p>
                                    </div>
                                    <Link
                                        to="/billing"
                                        className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-zinc-300 hover:bg-pink-600/15 hover:text-pink-300 transition"
                                    >
                                        <CreditCardIcon size={16} />
                                        Billing
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-zinc-300 hover:bg-pink-600/15 hover:text-pink-300 transition"
                                    >
                                        <LogOutIcon size={16} />
                                        Logout
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="hidden md:flex items-center gap-2">
                            <Link to={loginHref} className="px-5 py-2.5 rounded-full text-zinc-200 hover:text-white hover:bg-white/10 transition">
                                Log in
                            </Link>
                            <Link to={signupHref} className="px-6 py-2.5 bg-pink-600 hover:bg-pink-700 active:scale-95 transition-all rounded-full">
                                Get Started
                            </Link>
                        </div>
                    )}
                    <button onClick={() => setIsOpen(true)} className="md:hidden">
                        <MenuIcon size={26} className="active:scale-90 transition" />
                    </button>
                </div>
            </motion.nav>

            <div
                className={`fixed inset-0 z-100 bg-black/40 backdrop-blur flex flex-col items-center justify-center text-lg gap-8 md:hidden transition-transform duration-400 ${
                    isOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <Link onClick={() => setIsOpen(false)} to="/">Home</Link>
                <Link onClick={() => setIsOpen(false)} to="/generate">Generate</Link>
                {isLoggedIn ? (
                    <Link onClick={() => setIsOpen(false)} to="/my-generation">My Generations</Link>
                ) : (
                    <Link onClick={() => setIsOpen(false)} to="/about">About</Link>
                )}
                <Link onClick={() => setIsOpen(false)} to="/contact">Contact us</Link>

                {isLoggedIn && <Link onClick={() => setIsOpen(false)} to="/billing">Billing</Link>}
                {isLoggedIn ? (
                    <button
                        onClick={() => {
                            setIsOpen(false);
                            handleLogout();
                        }}
                    >
                        Logout
                    </button>
                ) : (
                    <>
                        <Link onClick={() => setIsOpen(false)} to={loginHref}>Log in</Link>
                        <Link onClick={() => setIsOpen(false)} to={signupHref} className="px-6 py-2 rounded-full bg-pink-600">Get Started</Link>
                    </>
                )}

                <button
                    onClick={() => setIsOpen(false)}
                    className="active:ring-3 active:ring-white aspect-square size-10 p-1 items-center justify-center bg-pink-600 hover:bg-pink-700 transition text-white rounded-md flex"
                >
                    <XIcon />
                </button>
            </div>
        </>
    );
}