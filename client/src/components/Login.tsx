import { useEffect, useRef, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { AnimatePresence, motion } from "motion/react"
import { CheckIcon, EyeIcon, EyeOffIcon, Loader2Icon, LockIcon, MailIcon, SparklesIcon, UserIcon } from "lucide-react"
import toast from "react-hot-toast"
import SoftBackdop from "./SoftBackdop"
import GoogleSignInButton, { useGoogleAvailable } from "./GoogleSignInButton"
import { useAuth } from "../context/AuthContext"
import { dummyThumbnails, type IUser } from "../../assets/assets"
import { safeRedirect } from "../configs/authRedirect"

type Mode = "login" | "register"

// Same limits as the server (server/validation/schemas.ts)
const PASSWORD_MIN = 8
const NAME_MAX = 50
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const perks = ["Thumbnails ready in seconds", "5 styles, 8 color palettes, 3 sizes", "All your designs saved in one place"]

// 0–4 score for the strength meter on sign up
function passwordScore(password: string): number {
    let score = 0
    if (password.length >= PASSWORD_MIN) score++
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
    if (/\d/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password)) score++
    return score
}
const strengthLabels = ["Too short", "Weak", "Okay", "Good", "Strong"]
const strengthColors = ["bg-red-500", "bg-red-500", "bg-amber-400", "bg-lime-400", "bg-emerald-500"]

const Login = () => {
    const [searchParams] = useSearchParams()
    const modeParam = searchParams.get("mode") === "signup" ? "register" : "login"
    const [mode, setMode] = useState<Mode>(modeParam)
    // Where to go after logging in, e.g. /login?redirect=/generate (same-site paths only)
    const redirectTo = safeRedirect(searchParams.get("redirect"), "")
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [errors, setErrors] = useState<Partial<Record<"name" | "email" | "password", string>>>({})
    const { authLoading, user, login, signUp, loginWithGoogle } = useAuth()
    const googleAvailable = useGoogleAvailable()
    const navigate = useNavigate()

    const [formData, setFormData] = useState({ name: "", email: "", password: "" })

    // Set while this page is handling its own login, so the effect below doesn't also redirect
    const handlingLogin = useRef(false)

    // Already logged in (e.g. opened /login directly): go straight on
    useEffect(() => {
        if (!authLoading && user && !handlingLogin.current) navigate(redirectTo || "/", { replace: true })
    }, [authLoading, user, navigate, redirectTo])

    // Follow ?mode=signup changes while already on this page (e.g. navbar "Get Started")
    useEffect(() => {
        setMode(modeParam)
    }, [modeParam])

    // New accounts go to Generate (the natural first step); returning users go back where they were
    const finishLogin = (loggedIn: IUser, isNewAccount: boolean) => {
        const firstName = loggedIn.name.split(" ")[0]
        if (isNewAccount) {
            toast.success(`Welcome to Thumblify, ${firstName}! Let's make your first thumbnail.`)
            navigate(redirectTo || "/generate", { replace: true })
        } else {
            toast.success(`Welcome back, ${firstName}!`)
            navigate(redirectTo || "/", { replace: true })
        }
    }

    const switchMode = (next: Mode) => {
        setMode(next)
        setErrors({})
        setShowPassword(false)
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
        if (errors[name as keyof typeof errors]) setErrors(prev => ({ ...prev, [name]: undefined }))
    }

    const validate = () => {
        const found: typeof errors = {}
        if (mode === "register") {
            if (!formData.name.trim()) found.name = "Please enter your name"
            else if (formData.name.trim().length > NAME_MAX) found.name = `Name must be at most ${NAME_MAX} characters`
        }
        if (!formData.email.trim()) found.email = "Please enter your email"
        else if (!EMAIL_PATTERN.test(formData.email.trim())) found.email = "Please enter a valid email address"
        if (!formData.password) found.password = "Please enter your password"
        else if (mode === "register" && formData.password.length < PASSWORD_MIN) found.password = `Use at least ${PASSWORD_MIN} characters`
        setErrors(found)
        return Object.keys(found).length === 0
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!validate()) return
        setLoading(true)
        handlingLogin.current = true
        const loggedIn = mode === "login"
            ? await login({ email: formData.email.trim(), password: formData.password })
            : await signUp({ name: formData.name.trim(), email: formData.email.trim(), password: formData.password })
        setLoading(false)
        if (loggedIn) finishLogin(loggedIn, mode === "register")
        else handlingLogin.current = false
    }

    const handleGoogle = async (credential: string) => {
        setLoading(true)
        handlingLogin.current = true
        const loggedIn = await loginWithGoogle(credential)
        setLoading(false)
        // Google can't tell us here whether the account is new, so treat it as a returning user
        if (loggedIn) finishLogin(loggedIn, false)
        else handlingLogin.current = false
    }

    const field = (hasError: boolean) =>
        `flex items-center gap-3 rounded-xl bg-white/5 px-4 h-12 ring-1 transition-all focus-within:ring-2 ${
            hasError ? "ring-red-500/70 focus-within:ring-red-500" : "ring-white/10 focus-within:ring-pink-500"
        }`
    const input = "w-full bg-transparent text-white placeholder-zinc-500 outline-none"
    const score = passwordScore(formData.password)
    const showcase = dummyThumbnails.slice(0, 3)

    // Still checking the session: show a spinner instead of flashing the form
    if (authLoading || user) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Loader2Icon className="size-8 animate-spin text-pink-500" />
            </div>
        )
    }

    return (
        <>
            <SoftBackdop />
            <div className="min-h-screen px-4 pb-12 pt-28 md:px-8">
                <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/70 shadow-2xl shadow-pink-950/40 backdrop-blur lg:grid-cols-2">
                    {/* Left: brand panel (wide screens only) */}
                    <div className="relative hidden flex-col justify-between overflow-hidden bg-linear-to-br from-pink-700 via-pink-900 to-zinc-950 p-10 lg:flex">
                        <div className="absolute -right-24 -top-24 size-72 rounded-full bg-pink-500/30 blur-3xl" />
                        <div className="relative">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                                <SparklesIcon className="size-3.5" /> AI thumbnail generator
                            </span>
                            <h2 className="mt-5 text-3xl font-semibold leading-tight">Thumbnails that get clicked.</h2>
                            <p className="mt-3 text-sm text-pink-100/80">Describe your video, pick a style and let AI design it for you.</p>
                            <ul className="mt-6 space-y-2.5">
                                {perks.map(perk => (
                                    <li key={perk} className="flex items-center gap-2 text-sm text-pink-50">
                                        <span className="flex size-5 items-center justify-center rounded-full bg-white/20">
                                            <CheckIcon className="size-3" />
                                        </span>
                                        {perk}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Floating stack of sample thumbnails */}
                        <div className="relative mt-10 h-56">
                            {showcase.map((thumb, index) => (
                                <motion.img
                                    key={thumb._id}
                                    src={thumb.image_url}
                                    alt=""
                                    className="absolute aspect-video w-64 rounded-xl border border-white/20 object-cover shadow-2xl"
                                    style={{ left: `${index * 18}%`, top: `${index * 22}%`, zIndex: index }}
                                    initial={{ opacity: 0, y: 30, rotate: 0 }}
                                    animate={{ opacity: 1, y: [0, -8, 0], rotate: [-6, 2, 8][index] }}
                                    transition={{
                                        opacity: { delay: 0.2 + index * 0.15 },
                                        rotate: { delay: 0.2 + index * 0.15, type: "spring", stiffness: 120 },
                                        y: { duration: 4 + index, repeat: Infinity, ease: "easeInOut", delay: index * 0.6 },
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Right: form */}
                    <div className="p-8 sm:p-10">
                        <h1 className="text-2xl font-semibold text-white">
                            {mode === "login" ? "Welcome back" : "Create your account"}
                        </h1>
                        <p className="mt-1.5 text-sm text-zinc-400">
                            {mode === "login" ? "Log in to keep creating thumbnails." : "Start generating thumbnails in under a minute."}
                        </p>

                        {/* Login / Sign up switch */}
                        <div className="mt-6 grid grid-cols-2 rounded-full bg-white/5 p-1 ring-1 ring-white/10">
                            {(["login", "register"] as Mode[]).map(m => (
                                <button
                                    key={m}
                                    type="button"
                                    onClick={() => switchMode(m)}
                                    className="relative rounded-full py-2 text-sm font-medium"
                                >
                                    {mode === m && (
                                        <motion.span
                                            layoutId="auth-tab"
                                            className="absolute inset-0 rounded-full bg-pink-600"
                                            transition={{ type: "spring", stiffness: 400, damping: 32 }}
                                        />
                                    )}
                                    <span className={`relative ${mode === m ? "text-white" : "text-zinc-400 hover:text-zinc-200"}`}>
                                        {m === "login" ? "Log in" : "Sign up"}
                                    </span>
                                </button>
                            ))}
                        </div>

                        <div className="mt-6">
                            <GoogleSignInButton onCredential={handleGoogle} text={mode === "login" ? "signin_with" : "signup_with"} />
                        </div>

                        {googleAvailable !== false && (
                            <div className="my-6 flex items-center gap-3 text-xs text-zinc-500">
                                <div className="h-px flex-1 bg-white/10" />
                                or continue with email
                                <div className="h-px flex-1 bg-white/10" />
                            </div>
                        )}

                        <form noValidate onSubmit={handleSubmit} className={`space-y-4 ${googleAvailable === false ? "mt-6" : ""}`}>
                            <AnimatePresence initial={false}>
                                {mode === "register" && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className="overflow-hidden"
                                    >
                                        <label htmlFor="auth-name" className="mb-1.5 block text-sm text-zinc-300">Name</label>
                                        <div className={field(!!errors.name)}>
                                            <UserIcon className="size-4 text-pink-500" />
                                            <input id="auth-name" type="text" name="name" autoComplete="name" maxLength={NAME_MAX}
                                                placeholder="Your name" className={input} value={formData.name} onChange={handleChange} />
                                        </div>
                                        {errors.name && <p className="mt-1.5 text-xs text-red-400">{errors.name}</p>}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div>
                                <label htmlFor="auth-email" className="mb-1.5 block text-sm text-zinc-300">Email</label>
                                <div className={field(!!errors.email)}>
                                    <MailIcon className="size-4 text-pink-500" />
                                    <input id="auth-email" type="email" name="email" autoComplete="email"
                                        placeholder="you@example.com" className={input} value={formData.email} onChange={handleChange} />
                                </div>
                                {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>}
                            </div>

                            <div>
                                <label htmlFor="auth-password" className="mb-1.5 block text-sm text-zinc-300">Password</label>
                                <div className={field(!!errors.password)}>
                                    <LockIcon className="size-4 text-pink-500" />
                                    <input id="auth-password" type={showPassword ? "text" : "password"} name="password"
                                        autoComplete={mode === "login" ? "current-password" : "new-password"}
                                        placeholder={mode === "login" ? "Your password" : `At least ${PASSWORD_MIN} characters`}
                                        className={input} value={formData.password} onChange={handleChange} />
                                    <button type="button" onClick={() => setShowPassword(v => !v)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        className="text-zinc-400 transition hover:text-white">
                                        {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                                    </button>
                                </div>
                                {errors.password && <p className="mt-1.5 text-xs text-red-400">{errors.password}</p>}

                                {mode === "register" && formData.password && (
                                    <div className="mt-2.5">
                                        <div className="grid grid-cols-4 gap-1.5">
                                            {[0, 1, 2, 3].map(i => (
                                                <div key={i} className={`h-1 rounded-full transition-colors ${i < score ? strengthColors[score] : "bg-white/10"}`} />
                                            ))}
                                        </div>
                                        <p className="mt-1 text-xs text-zinc-500">Password strength: {strengthLabels[score]}</p>
                                    </div>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="mt-2 h-12 w-full rounded-full bg-linear-to-b from-pink-500 to-pink-600 font-medium text-white shadow-lg shadow-pink-900/40 transition hover:from-pink-600 hover:to-pink-700 active:scale-[0.99] disabled:opacity-60"
                            >
                                {loading ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
                            </button>
                        </form>

                        <p className="mt-6 text-center text-sm text-zinc-400">
                            {mode === "login" ? "New to Thumblify?" : "Already have an account?"}{" "}
                            <button type="button" onClick={() => switchMode(mode === "login" ? "register" : "login")}
                                className="font-medium text-pink-400 hover:text-pink-300 hover:underline">
                                {mode === "login" ? "Create an account" : "Log in"}
                            </button>
                        </p>

                        <p className="mt-6 text-center text-xs text-zinc-500">
                            By continuing you agree to our{" "}
                            <Link to="/terms" className="underline hover:text-zinc-300">Terms</Link> and{" "}
                            <Link to="/privacy" className="underline hover:text-zinc-300">Privacy Policy</Link>.
                        </p>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Login
