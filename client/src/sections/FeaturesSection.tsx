'use client'
import SectionTitle from "../components/SectionTitle";
import { ArrowRightIcon, ArrowUpRight, ClockIcon, WandSparklesIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { dummyThumbnails } from "../../assets/assets";
import { motion } from "motion/react";
import { featuresData } from "../data/features";
import type { IFeature } from "../types";

const spring = { type: "spring", stiffness: 320, damping: 70, mass: 1 } as const;

const fadeUp = {
    initial: { y: 150, opacity: 0 },
    whileInView: { y: 0, opacity: 1 },
    viewport: { once: true },
};

// The sample used in the "idea -> thumbnail" demo
const demo = dummyThumbnails.find(t => t.title.includes("ReactJS")) ?? dummyThumbnails[0];

export default function FeaturesSection() {
    return (
        <section id="features" className="px-4 md:px-16 lg:px-24 xl:px-32">
            <SectionTitle
                text1="Features"
                text2="Why use our generator?"
                text3="Everything you need to turn a video idea into a thumbnail people want to click."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-16 px-6 max-w-5xl mx-auto">
                {featuresData.map((feature: IFeature, index: number) => (
                    <motion.div
                        key={feature.title}
                        className={`${index === 1 ? "p-px rounded-[13px] bg-linear-to-br from-pink-600 to-slate-800" : ""} ${index === 2 ? "sm:col-span-2 sm:max-w-sm sm:mx-auto sm:w-full lg:col-span-1 lg:max-w-none" : ""}`}
                        {...fadeUp}
                        transition={{ ...spring, delay: index * 0.15 }}
                    >
                        <div className="h-full p-6 rounded-xl space-y-4 border border-slate-800 bg-slate-950">
                            <img src={feature.icon} alt={feature.title} className="size-6" />
                            <h3 className="text-base font-medium text-white">{feature.title}</h3>
                            <p className="text-slate-400 pb-2">{feature.description}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Idea -> thumbnail demo, using one of the sample thumbnails */}
            <div className="relative mx-auto mt-32 max-w-5xl">
                <div className="absolute -left-20 -top-10 -z-10 size-100 rounded-full bg-pink-500/30 blur-3xl" />

                <motion.h3
                    className="max-w-2xl text-2xl font-medium text-slate-200 md:text-3xl"
                    {...fadeUp}
                    transition={spring}
                >
                    From a video title to a thumbnail, without opening a design tool.
                </motion.h3>

                <div className="mt-10 grid items-center gap-6 md:grid-cols-[1fr_auto_1.4fr]">
                    {/* What you type */}
                    <motion.div
                        className="rounded-2xl border border-white/10 bg-zinc-950/80 p-5 shadow-xl"
                        {...fadeUp}
                        transition={{ ...spring, stiffness: 240 }}
                    >
                        <p className="text-xs uppercase tracking-wide text-zinc-500">Title</p>
                        <p className="mt-1.5 rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-zinc-100">
                            {demo.title}
                        </p>
                        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                            <div>
                                <p className="text-xs uppercase tracking-wide text-zinc-500">Style</p>
                                <p className="mt-1.5 rounded-lg bg-white/5 px-3 py-2 text-zinc-200">{demo.style}</p>
                            </div>
                            <div>
                                <p className="text-xs uppercase tracking-wide text-zinc-500">Size</p>
                                <p className="mt-1.5 rounded-lg bg-white/5 px-3 py-2 text-zinc-200">{demo.aspect_ratio} YouTube</p>
                            </div>
                        </div>
                        <div className="mt-4 flex h-10 items-center justify-center gap-2 rounded-lg bg-linear-to-b from-pink-500 to-pink-600 text-sm font-medium">
                            <WandSparklesIcon className="size-4" />
                            Generate
                        </div>
                    </motion.div>

                    <motion.div
                        className="flex justify-center"
                        {...fadeUp}
                        transition={{ ...spring, delay: 0.1 }}
                    >
                        <div className="flex size-11 items-center justify-center rounded-full border border-pink-700 bg-pink-950 text-pink-300 max-md:rotate-90">
                            <ArrowRightIcon className="size-5" />
                        </div>
                    </motion.div>

                    {/* What you get */}
                    <motion.div {...fadeUp} transition={{ ...spring, delay: 0.2 }}>
                        <div className="overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-pink-950/50">
                            <img src={demo.image_url} alt={demo.title} className="aspect-video w-full object-cover" />
                        </div>
                        <p className="mt-3 flex items-center gap-2 text-sm text-slate-400">
                            <ClockIcon className="size-4 text-pink-400" /> Ready in about 10 seconds
                        </p>
                    </motion.div>
                </div>

                <motion.div className="mt-10" {...fadeUp} transition={spring}>
                    <Link
                        to="/generate"
                        className="group inline-flex items-center gap-2 text-pink-500 transition hover:text-pink-400"
                    >
                        Try it with your own title
                        <ArrowUpRight className="size-5 transition duration-300 group-hover:translate-x-0.5" />
                    </Link>
                </motion.div>
            </div>
        </section>
    );
}