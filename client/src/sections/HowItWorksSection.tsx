import { motion } from "motion/react";
import { DownloadIcon, PaletteIcon, PencilLineIcon } from "lucide-react";
import { Link } from "react-router-dom";
import SectionTitle from "../components/SectionTitle";

const steps = [
    {
        icon: PencilLineIcon,
        title: "Describe your video",
        text: "Type your video title and, if you like, a few extra details about what should be in the picture.",
    },
    {
        icon: PaletteIcon,
        title: "Pick a look",
        text: "Choose a style, a color palette and the size you need: YouTube, square posts or vertical shorts.",
    },
    {
        icon: DownloadIcon,
        title: "Generate & download",
        text: "Our AI creates your thumbnail in seconds. Preview it on a YouTube-style page, then download it.",
    },
];

export default function HowItWorksSection() {
    return (
        <section id="how-it-works" className="px-4 md:px-16 lg:px-24 xl:px-32">
            <SectionTitle text1="How it works" text2="From idea to thumbnail in 3 steps" text3="No design tools, no templates to fiddle with. Just describe it and generate." />

            <div className="relative mx-auto mt-16 grid max-w-5xl gap-6 md:grid-cols-3">
                {/* connecting line behind the step numbers on wide screens */}
                <div className="absolute left-[16%] right-[16%] top-7 hidden h-px bg-linear-to-r from-transparent via-pink-700 to-transparent md:block" />

                {steps.map((step, index) => (
                    <motion.div
                        key={step.title}
                        className="relative flex flex-col items-center text-center"
                        initial={{ y: 80, opacity: 0 }}
                        whileInView={{ y: 0, opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.15, type: "spring", stiffness: 260, damping: 70, mass: 1 }}
                    >
                        <div className="relative flex size-14 items-center justify-center rounded-2xl border border-pink-700 bg-pink-950 text-pink-300 shadow-lg shadow-pink-900/40">
                            <step.icon className="size-6" />
                            <span className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-pink-600 text-xs font-semibold text-white">
                                {index + 1}
                            </span>
                        </div>
                        <h4 className="mt-5 text-lg font-medium text-white">{step.title}</h4>
                        <p className="mt-2 max-w-xs text-sm text-slate-400">{step.text}</p>
                    </motion.div>
                ))}
            </div>

            <div className="mt-12 flex justify-center">
                <Link to="/generate" className="rounded-full bg-pink-600 px-8 py-3 font-medium text-white transition hover:bg-pink-700 active:scale-95">
                    Try it now
                </Link>
            </div>
        </section>
    );
}
