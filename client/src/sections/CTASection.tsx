import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginPath } from "../configs/authRedirect";

export default function CTASection() {
    const { isLoggedIn } = useAuth();

    return (
        <motion.div
            className="max-w-5xl py-16 mt-40 md:pl-20 md:pr-16 md:w-full max-md:mx-4 md:mx-auto flex flex-col md:flex-row max-md:gap-6 items-center justify-between text-left bg-linear-to-b from-pink-900 to-pink-950 rounded-2xl p-6 text-white"
            initial={{ y: 150, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 320, damping: 70, mass: 1 }}
        >
            <div>
                <h2 className="text-4xl md:text-[46px] md:leading-15 font-semibold bg-linear-to-r from-white to-pink-400 text-transparent bg-clip-text">
                    Your next thumbnail is a title away
                </h2>
                <p className="mt-2 text-lg text-pink-100/80">
                    {isLoggedIn
                        ? "Pick up where you left off and create your next one."
                        : "Create a free account and make your first thumbnail in under a minute."}
                </p>
            </div>
            <Link
                to={isLoggedIn ? "/generate" : loginPath("/generate", "signup")}
                className="shrink-0 px-10 py-3 text-slate-900 font-medium bg-white hover:bg-slate-200 active:scale-95 transition rounded-full text-sm mt-4 md:mt-0"
            >
                {isLoggedIn ? "Generate a thumbnail" : "Create free account"}
            </Link>
        </motion.div>
    );
}
