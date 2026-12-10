import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRightIcon } from "lucide-react";
import SoftBackdop from "../components/SoftBackdop";
import type { IInfoPage } from "../data/infoPages";

export default function InfoPage({ page, children }: { page: IInfoPage; children?: ReactNode }) {
    return (
        <>
            <SoftBackdop />
            <div className="min-h-screen px-4 pt-36 md:px-16 lg:px-24 xl:px-32">
                <motion.div
                    className="mx-auto max-w-2xl text-center"
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 240, damping: 70, mass: 1 }}
                >
                    <span className="rounded-full bg-pink-200/15 px-4 py-1 text-sm text-pink-100">{page.badge}</span>
                    <h1 className="mt-5 text-4xl font-medium md:text-5xl">{page.title}</h1>
                    <p className="mt-4 text-slate-400">{page.intro}</p>
                    {page.lastUpdated && <p className="mt-2 text-xs text-slate-500">Last updated: {page.lastUpdated}</p>}
                </motion.div>

                {page.sections.length > 0 && (
                    <div className="mx-auto mt-14 grid max-w-4xl gap-5 md:grid-cols-2">
                        {page.sections.map((section, index) => (
                            <motion.div
                                key={section.heading}
                                className="rounded-2xl border border-white/10 bg-white/5 p-6"
                                initial={{ y: 30, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.1 + index * 0.08, type: "spring", stiffness: 240, damping: 70, mass: 1 }}
                            >
                                <h2 className="text-lg font-medium text-white">{section.heading}</h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-400">{section.body}</p>
                            </motion.div>
                        ))}
                    </div>
                )}

                {children}

                {page.cta && (
                    <div className="mt-12 flex justify-center">
                        <Link
                            to={page.cta.to}
                            className="flex items-center gap-2 rounded-full bg-pink-600 px-8 py-3 font-medium text-white transition hover:bg-pink-700 active:scale-95"
                        >
                            {page.cta.label}
                            <ArrowRightIcon className="size-4" />
                        </Link>
                    </div>
                )}
            </div>
        </>
    );
}
