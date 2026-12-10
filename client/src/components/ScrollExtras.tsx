import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { ArrowUpIcon } from "lucide-react";

// A thin progress bar at the top of the page and a "back to top" button.
export default function ScrollExtras() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
    const [showTop, setShowTop] = useState(false);

    useEffect(() => {
        const onScroll = () => setShowTop(window.scrollY > 600);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <>
            <motion.div
                className="fixed left-0 right-0 top-0 z-60 h-0.5 origin-left bg-linear-to-r from-pink-500 to-pink-300"
                style={{ scaleX }}
            />
            <AnimatePresence>
                {showTop && (
                    <motion.button
                        type="button"
                        aria-label="Back to top"
                        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                        className="fixed bottom-6 right-6 z-60 flex size-11 items-center justify-center rounded-full bg-pink-600 shadow-lg shadow-pink-900/50 transition hover:bg-pink-700"
                        initial={{ opacity: 0, y: 20, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.8 }}
                    >
                        <ArrowUpIcon className="size-5" />
                    </motion.button>
                )}
            </AnimatePresence>
        </>
    );
}
