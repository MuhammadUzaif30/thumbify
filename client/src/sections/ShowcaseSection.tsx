import Marquee from "react-fast-marquee";
import { motion } from "motion/react";
import SectionTitle from "../components/SectionTitle";
import { dummyThumbnails } from "../../assets/assets";

// Sample thumbnails in different styles, scrolling in two rows.
const samples = dummyThumbnails.map(t => ({ id: t._id, title: t.title, style: t.style, image: t.image_url as string }));
const firstRow = samples.slice(0, 4);
const secondRow = samples.slice(3);

function ThumbCard({ title, style, image }: { title: string; style: string; image: string }) {
    return (
        <div className="group mx-3 w-80 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-zinc-950">
            <div className="aspect-video overflow-hidden bg-black">
                <img
                    src={image}
                    alt={title}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
            </div>
            <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                <p className="truncate text-sm text-zinc-200">{title}</p>
                <span className="shrink-0 rounded-full bg-pink-600/15 px-2 py-0.5 text-[11px] text-pink-300">{style}</span>
            </div>
        </div>
    );
}

export default function ShowcaseSection() {
    return (
        <section id="examples">
            <div className="px-4 md:px-16 lg:px-24 xl:px-32">
                <SectionTitle
                    text1="Examples"
                    text2="See what you can create"
                    text3="A few sample thumbnails. Yours start from a title and a style, and are ready in seconds."
                />
            </div>

            <motion.div
                className="mt-14 space-y-6"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
            >
                <Marquee gradient gradientColor="#000" gradientWidth={120} speed={30} pauseOnHover>
                    {firstRow.map(s => <ThumbCard key={s.id} {...s} />)}
                </Marquee>
                <Marquee gradient gradientColor="#000" gradientWidth={120} speed={30} direction="right" pauseOnHover>
                    {secondRow.map(s => <ThumbCard key={s.id} {...s} />)}
                </Marquee>
            </motion.div>
        </section>
    );
}
