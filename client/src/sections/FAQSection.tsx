import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDownIcon } from "lucide-react";
import { Link } from "react-router-dom";
import SectionTitle from "../components/SectionTitle";

const faqs = [
    {
        q: "Do I need any design skills?",
        a: "Not at all. Type your video title, pick a style and color palette, and the AI takes care of the design.",
    },
    {
        q: "How long does it take to generate a thumbnail?",
        a: "Usually around 10 seconds. You'll see a preview as soon as it's ready.",
    },
    {
        q: "Is there a limit on how many I can create?",
        a: "Yes, each account has a daily generation limit that resets at midnight UTC. You can always see how many you have left on the Generate page.",
    },
    {
        q: "Which sizes are supported?",
        a: "16:9 for YouTube videos, 1:1 for square social posts and 9:16 for Shorts, Reels and TikTok.",
    },
    {
        q: "Can I download and reuse my thumbnails?",
        a: "Yes. Every thumbnail you generate is saved in My Generations, where you can preview, download or delete it.",
    },
    {
        q: "What happens if I delete a thumbnail?",
        a: "It's removed from your gallery right away. Deleted thumbnails still count toward that day's limit.",
    },
];

export default function FAQSection() {
    const [open, setOpen] = useState<number | null>(0);

    return (
        <section id="faq" className="px-4 md:px-16 lg:px-24 xl:px-32">
            <SectionTitle text1="FAQ" text2="Frequently asked questions" text3="Everything you need to know before creating your first thumbnail." />

            <div className="mx-auto mt-14 max-w-3xl space-y-3">
                {faqs.map((item, index) => {
                    const isOpen = open === index;
                    return (
                        <motion.div
                            key={item.q}
                            className={`rounded-xl border transition-colors ${isOpen ? "border-pink-700 bg-pink-950/40" : "border-white/10 bg-white/5"}`}
                            initial={{ y: 40, opacity: 0 }}
                            whileInView={{ y: 0, opacity: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.05, type: "spring", stiffness: 260, damping: 70, mass: 1 }}
                        >
                            <button
                                type="button"
                                onClick={() => setOpen(isOpen ? null : index)}
                                aria-expanded={isOpen}
                                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                            >
                                <span className="font-medium text-white">{item.q}</span>
                                <ChevronDownIcon className={`size-5 shrink-0 text-pink-400 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                            </button>
                            <AnimatePresence initial={false}>
                                {isOpen && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.25 }}
                                        className="overflow-hidden"
                                    >
                                        <p className="px-5 pb-4 text-sm leading-relaxed text-slate-400">{item.a}</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    );
                })}
            </div>

            <p className="mt-8 text-center text-sm text-slate-400">
                Still have a question?{" "}
                <Link to="/contact" className="text-pink-400 hover:text-pink-300 hover:underline">Send us a message</Link>
            </p>
        </section>
    );
}
