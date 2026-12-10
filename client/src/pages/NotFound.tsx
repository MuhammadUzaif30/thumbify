import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { HomeIcon, SparklesIcon } from "lucide-react";
import SoftBackdop from "../components/SoftBackdop";

export default function NotFound() {
    return (
        <>
            <SoftBackdop />
            <div className="flex min-h-screen flex-col items-center justify-center px-4 pt-24 text-center">
                <motion.p
                    className="bg-linear-to-b from-pink-400 to-pink-800 bg-clip-text text-8xl font-bold text-transparent md:text-9xl"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                >
                    404
                </motion.p>
                <motion.div
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1, type: "spring", stiffness: 240, damping: 70, mass: 1 }}
                >
                    <h1 className="mt-4 text-2xl font-medium md:text-3xl">This page went off-frame</h1>
                    <p className="mx-auto mt-3 max-w-md text-slate-400">
                        The page you're looking for doesn't exist or was moved. Let's get you back on track.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link to="/" className="flex items-center gap-2 rounded-full bg-pink-600 px-6 py-2.5 transition hover:bg-pink-700">
                            <HomeIcon className="size-4" />
                            Back to home
                        </Link>
                        <Link to="/generate" className="flex items-center gap-2 rounded-full border border-pink-900 px-6 py-2.5 transition hover:bg-pink-950/50">
                            <SparklesIcon className="size-4" />
                            Generate a thumbnail
                        </Link>
                    </div>
                </motion.div>
            </div>
        </>
    );
}
