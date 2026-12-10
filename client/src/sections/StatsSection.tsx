import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView } from "motion/react";
import { aspectRatios, colorSchemes, thumbnailStyles } from "../../assets/assets";

// Every number here comes from what the app actually offers, so it stays true as options are added.
const stats = [
    { value: thumbnailStyles.length, suffix: "", label: "Thumbnail styles" },
    { value: colorSchemes.length, suffix: "", label: "Color palettes" },
    { value: aspectRatios.length, suffix: "", label: "Sizes for every platform" },
    { value: 10, prefix: "~", suffix: "s", label: "Average generation time" },
];

function CountUp({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true });
    const [display, setDisplay] = useState(0);

    useEffect(() => {
        if (!inView) return;
        const controls = animate(0, to, { duration: 1.4, ease: "easeOut", onUpdate: v => setDisplay(Math.round(v)) });
        return () => controls.stop();
    }, [inView, to]);

    return <span ref={ref}>{prefix}{display}{suffix}</span>;
}

export default function StatsSection() {
    return (
        <section className="px-4 md:px-16 lg:px-24 xl:px-32">
            <motion.div
                className="mx-auto mt-24 grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-pink-900/60 bg-pink-900/40 md:grid-cols-4"
                initial={{ y: 60, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 240, damping: 70, mass: 1 }}
            >
                {stats.map(stat => (
                    <div key={stat.label} className="bg-black/80 px-6 py-8 text-center">
                        <p className="text-4xl font-semibold text-white">
                            <CountUp to={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
                        </p>
                        <p className="mt-2 text-sm text-slate-400">{stat.label}</p>
                    </div>
                ))}
            </motion.div>
        </section>
    );
}
