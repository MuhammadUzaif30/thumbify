import { useEffect, useState } from "react"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import { loginPath } from "../configs/authRedirect"
import SoftBackdop from "../components/SoftBackdop"
import { colorSchemes, thumbnailStyles, type AspectRatio, type IThumbnail, type ThumbnailStyle } from "../../assets/assets"
import AspectRatioSelector from "../components/AspectRatioSelector"
import StyleSelector from "../components/StyleSelector"
import ColorSchemeSelector from "../components/ColorSchemeSelector"
import PreviewPanel from "../components/PreviewPanel"
import { useAuth } from "../context/AuthContext"
import api from "../configs/api"
import toast from "react-hot-toast"
import { LightbulbIcon, ShuffleIcon } from "lucide-react"
import UsageMeter from "../components/UsageMeter"
import { useUsage } from "../hooks/useUsage"
import { ideas, type IIdea } from "../data/ideas"

const pickRandom = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]
const shuffled = <T,>(items: readonly T[]): T[] => [...items].sort(() => Math.random() - 0.5)

const Generate = () => {
    const navigate = useNavigate()
    const { isLoggedIn, authLoading } = useAuth()
    const { pathname } = useLocation()

    const { id } = useParams<{ id: string }>()
    const [title, setTitle] = useState("")
    const [additionalDetails, setAdditionalDetails] = useState("")

    const [thumbnail, setThumbnail] = useState<IThumbnail | null>(null)
    const [loading, setLoading] = useState(false)

    const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9")
    const [colorSchemeId, setColorSchemeId] = useState<string>(colorSchemes[0].id)
    const [style, setStyle] = useState<ThumbnailStyle>("Bold & Graphic")

    const [styleDropdownOpen, setStyleDropdownOpen] = useState(false)

    const { usage, refresh: refreshUsage } = useUsage()
    const limitReached = usage?.remaining === 0
    // A few random ideas to show as chips, picked once per visit
    const [ideaChips] = useState<IIdea[]>(() => shuffled(ideas).slice(0, 4))

    const applyIdea = (idea: IIdea) => {
        setTitle(idea.title)
        setAdditionalDetails(idea.prompt ?? "")
    }

    const handleSurprise = () => {
        applyIdea(pickRandom(ideas))
        setStyle(pickRandom(thumbnailStyles))
        setColorSchemeId(pickRandom(colorSchemes).id)
        toast("Random idea loaded. Tweak it or hit Generate!", { icon: "🎲" })
    }

    const handleGenerate = async () => {
        if (!isLoggedIn) return navigate(loginPath(pathname))
        if (!title.trim()) return toast.error("Title is required")

        setLoading(true)
        try {
            const api_payload = {
                title,
                prompt: additionalDetails,
                style,
                aspect_ratio: aspectRatio,
                color_scheme: colorSchemeId,
                text_overlay: true,
            }
            const { data } = await api.post("/api/thumbnail/generate", api_payload)
            if (data.thumbnail) {
                setThumbnail(data.thumbnail)
                toast.success(data.message)
                navigate("/generate/" + data.thumbnail._id)
            }
        } catch (error: any) {
            console.log(error)
            toast.error(error?.response?.data?.message || error.message)
        } finally {
            setLoading(false)
            refreshUsage()
        }
    }

    // Ctrl/Cmd + Enter generates from anywhere in the form
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !id && !loading && !limitReached) {
            e.preventDefault()
            handleGenerate()
        }
    }

    const handleCreateNew = () => {
        setTitle("")
        setAdditionalDetails("")
        setThumbnail(null)
        navigate("/generate")
    }

    const fetchThumbnail = async () => {
        try {
            const { data } = await api.get(`/api/user/thumbnail/${id}`)
            const t = data?.thumbnail as IThumbnail | null
            setThumbnail(t)
            setLoading(!!t?.isGenerating)
            if (t && !t.isGenerating && !t.image_url) {
                toast.error("This generation failed. Please create a new one.")
                navigate("/generate")
            }
            setAdditionalDetails(t?.user_prompt || "")
            if (t?.color_scheme) setColorSchemeId(t.color_scheme)
            if (t?.aspect_ratio) setAspectRatio(t.aspect_ratio as AspectRatio)
            if (t?.style) setStyle(t.style as ThumbnailStyle)
            if (t?.title) setTitle(t.title)
        } catch (error: any) {
            console.log(error)
            toast.error(error?.response?.data?.message || error.message)
        }
    }

    // load the thumbnail when opening /generate/:id
    useEffect(() => {
        if (isLoggedIn && id) {
            fetchThumbnail()
        }
    }, [id, isLoggedIn])

    // A saved thumbnail (/generate/:id) needs a login: send logged-out visitors to log in and come back
    useEffect(() => {
        if (!authLoading && !isLoggedIn && id) navigate(loginPath(pathname), { replace: true })
    }, [authLoading, isLoggedIn, id, pathname, navigate])

    // clear the old preview when going back to /generate
    useEffect(() => {
        if (!id) {
            setThumbnail(null)
        }
    }, [id])

    // poll while it's still generating (e.g. after a page refresh)
    useEffect(() => {
        if (id && loading && isLoggedIn) {
            const interval = setInterval(fetchThumbnail, 5000)
            return () => clearInterval(interval)
        }
    }, [id, loading, isLoggedIn])

    return (
        <>
            <SoftBackdop />
            <div className="pt-24 min-h-screen">
                <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8">
                    <div className="grid lg:grid-cols-[400px_1fr] gap-8">
                        {/* LEFT PANEL */}
                        <div className="space-y-6">
                            <div onKeyDown={handleKeyDown} className="p-6 rounded-2xl bg-white/8 border border-white/12 shadow-xl space-y-6">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <h2 className="text-xl font-bold text-zinc-100 mb-1">Create Your Thumbnail</h2>
                                        <p className="text-sm text-zinc-400">Describe your vision and let AI bring it to life</p>
                                    </div>
                                    {!id && (
                                        <button
                                            type="button"
                                            onClick={handleSurprise}
                                            title="Fill the form with a random idea"
                                            className="flex shrink-0 items-center gap-1.5 rounded-full border border-pink-500/40 px-3 py-1.5 text-xs text-pink-200 hover:bg-pink-600/20 transition"
                                        >
                                            <ShuffleIcon className="size-3.5" />
                                            Surprise me
                                        </button>
                                    )}
                                </div>

                                {/* fields lock when viewing a saved thumbnail */}
                                <div className={`space-y-5 ${id ? "pointer-events-none opacity-80" : ""}`}>
                                    {/* TITLE INPUT */}
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium">Title or Topic</label>
                                        <input
                                            type="text"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            maxLength={100}
                                            placeholder="e.g., 10 Tips for Better Sleep"
                                            className="w-full px-4 py-3 rounded-lg border border-white/12 bg-black/20 text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
                                        />
                                        <div className="flex justify-end">
                                            <span className="text-xs text-zinc-400">
                                                {title.length}/100
                                            </span>
                                        </div>
                                        {!id && (
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="flex items-center gap-1 text-xs text-zinc-400">
                                                    <LightbulbIcon className="size-3.5 text-amber-300" />
                                                    Try:
                                                </span>
                                                {ideaChips.map(idea => (
                                                    <button
                                                        key={idea.title}
                                                        type="button"
                                                        onClick={() => applyIdea(idea)}
                                                        className="max-w-full truncate rounded-full bg-white/8 px-3 py-1 text-xs text-zinc-300 hover:bg-pink-600/25 hover:text-white transition"
                                                    >
                                                        {idea.title}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* ASPECT RATIO SELECTOR */}
                                    <AspectRatioSelector
                                        value={aspectRatio}
                                        onChange={setAspectRatio}
                                    />

                                    {/* STYLE SELECTOR */}
                                    <StyleSelector
                                        value={style}
                                        onChange={setStyle}
                                        isOpen={styleDropdownOpen}
                                        setIsOpen={setStyleDropdownOpen}
                                    />

                                    {/* COLOR SCHEME SELECTOR */}
                                    <ColorSchemeSelector
                                        value={colorSchemeId}
                                        onChange={setColorSchemeId}
                                    />

                                    {/* DETAILS */}
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium">
                                            Additional Prompts{" "}
                                            <span className="text-zinc-400 text-xs">
                                                (optional)
                                            </span>
                                        </label>
                                        <textarea
                                            value={additionalDetails}
                                            onChange={(e) => setAdditionalDetails(e.target.value)}
                                            rows={3}
                                            placeholder="Add any specific elements, mods, or style preferences..."
                                            className="w-full px-4 py-3 rounded-lg border border-white/10 bg-white/6 text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-500 resize-none"
                                        />
                                    </div>
                                </div>

                                {usage && !id && <UsageMeter usage={usage} compact />}

                                {/* BUTTON */}
                                {id ? (
                                    <button
                                        className="text-[15px] w-full py-3.5 rounded-xl font-medium bg-linear-to-b from-pink-500 to-pink-600 hover:from-pink-700 transition-colors"
                                        onClick={handleCreateNew}
                                    >
                                        Create New Thumbnail
                                    </button>
                                ) : (
                                    <div className="space-y-2">
                                        <button
                                            disabled={loading || limitReached}
                                            className="text-[15px] w-full py-3.5 rounded-xl font-medium bg-linear-to-b from-pink-500 to-pink-600 hover:from-pink-700 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
                                            onClick={handleGenerate}
                                        >
                                            {loading
                                                ? "Generating..."
                                                : !authLoading && !isLoggedIn
                                                    ? "Log in to generate"
                                                    : limitReached ? "Daily limit reached" : "Generate Thumbnail"}
                                        </button>
                                        <p className="text-center text-xs text-zinc-500">
                                            Tip: press <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-sans">Ctrl</kbd> + <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-sans">Enter</kbd> to generate
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* RIGHT PANEL */}
                        <div>
                            <div className="p-6 rounded-2xl bg-white/8 border border-white/10 shadow-xl">
                                <h2 className="text-lg font-bold text-zinc-100 mb-4">Preview</h2>
                                <PreviewPanel
                                    thumbnail={thumbnail}
                                    isLoading={loading}
                                    aspectRatio={aspectRatio}
                                />
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </>
    )
}

export default Generate