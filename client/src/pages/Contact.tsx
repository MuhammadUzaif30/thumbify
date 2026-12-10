import { useEffect, useState } from "react";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import { ClockIcon, LifeBuoyIcon, MailIcon, MessageSquareIcon, SendIcon, TagIcon, UserIcon } from "lucide-react";
import SoftBackdop from "../components/SoftBackdop";
import { useAuth } from "../context/AuthContext";

// Form limits. Keep these in sync with the server if a /api/contact endpoint is added later.
const NAME_MAX = 50;
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const TOPICS = ["General question", "Technical support", "Billing", "Feedback", "Partnership"] as const;

type FormState = { name: string; email: string; topic: string; message: string };
type Errors = Partial<Record<keyof FormState, string>>;

const infoCards = [
    { icon: ClockIcon, title: "Quick replies", text: "We usually respond within 24 hours on business days." },
    { icon: LifeBuoyIcon, title: "Account & support", text: "Trouble generating or logging in? Pick “Technical support”." },
    { icon: MessageSquareIcon, title: "Feedback welcome", text: "Ideas for new styles or features help shape Thumblify." },
];

function validate(form: FormState): Errors {
    const errors: Errors = {};
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    if (!name) errors.name = "Please enter your name";
    else if (name.length > NAME_MAX) errors.name = `Name must be at most ${NAME_MAX} characters`;

    if (!email) errors.email = "Please enter your email";
    else if (!EMAIL_PATTERN.test(email)) errors.email = "Please enter a valid email address";

    if (!form.topic) errors.topic = "Please choose a topic";

    if (!message) errors.message = "Please write a message";
    else if (message.length < MESSAGE_MIN) errors.message = `Message must be at least ${MESSAGE_MIN} characters`;
    else if (message.length > MESSAGE_MAX) errors.message = `Message must be at most ${MESSAGE_MAX} characters`;

    return errors;
}

export default function Contact() {
    const { user } = useAuth();
    const emptyForm: FormState = { name: user?.name ?? "", email: user?.email ?? "", topic: "", message: "" };

    const [form, setForm] = useState<FormState>(emptyForm);
    const [errors, setErrors] = useState<Errors>({});
    const [submitting, setSubmitting] = useState(false);

    // Prefill name and email once the logged-in user has loaded.
    useEffect(() => {
        if (user) {
            setForm(prev => ({ ...prev, name: prev.name || user.name, email: prev.email || user.email }));
        }
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        if (errors[name as keyof FormState]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const found = validate(form);
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        // Nothing is sent or stored yet: this only simulates a request.
        // Replace with an API call (e.g. api.post("/api/contact", form)) when a backend exists.
        setSubmitting(true);
        await new Promise(resolve => setTimeout(resolve, 800));
        setSubmitting(false);

        toast.success("Thanks for reaching out! We'll get back to you soon.");
        setForm({ ...emptyForm, name: user?.name ?? "", email: user?.email ?? "" });
        setErrors({});
    };

    const field = (hasError: boolean) =>
        `flex items-center gap-2 rounded-xl bg-slate-900/60 px-4 ring-1 transition-all focus-within:ring-2 ${
            hasError ? "ring-red-500/70 focus-within:ring-red-500" : "ring-slate-800 focus-within:ring-pink-600"
        }`;
    const input = "w-full bg-transparent py-3 text-white placeholder-slate-500 outline-none";
    const errorText = "mt-1.5 text-xs text-red-400";

    const messageLength = form.message.trim().length;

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
                    <span className="rounded-full bg-pink-200/15 px-4 py-1 text-sm text-pink-100">Contact us</span>
                    <h1 className="mt-5 text-4xl font-medium md:text-5xl">Let's talk about your thumbnails</h1>
                    <p className="mt-4 text-slate-400">
                        Questions, feedback or need a hand? Send us a message and our team will get back to you.
                    </p>
                </motion.div>

                <div className="mx-auto mt-14 grid max-w-5xl gap-8 lg:grid-cols-[1fr_1.6fr]">
                    <motion.div
                        className="flex flex-col gap-4"
                        initial={{ x: -40, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.1, type: "spring", stiffness: 240, damping: 70, mass: 1 }}
                    >
                        {infoCards.map(({ icon: Icon, title, text }) => (
                            <div key={title} className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-5">
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-pink-600/20 text-pink-400">
                                    <Icon className="size-5" />
                                </div>
                                <div>
                                    <p className="font-medium text-white">{title}</p>
                                    <p className="mt-1 text-sm text-slate-400">{text}</p>
                                </div>
                            </div>
                        ))}
                    </motion.div>

                    <motion.form
                        noValidate
                        onSubmit={handleSubmit}
                        className="rounded-2xl border border-slate-800 bg-slate-950/80 p-6 backdrop-blur md:p-8"
                        initial={{ x: 40, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.15, type: "spring", stiffness: 240, damping: 70, mass: 1 }}
                    >
                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label htmlFor="contact-name" className="mb-2 block text-sm font-medium text-slate-300">Your name</label>
                                <div className={field(!!errors.name)}>
                                    <UserIcon className="size-4 text-pink-500" />
                                    <input
                                        id="contact-name"
                                        name="name"
                                        type="text"
                                        autoComplete="name"
                                        maxLength={NAME_MAX}
                                        placeholder="Jane Doe"
                                        className={input}
                                        value={form.name}
                                        onChange={handleChange}
                                        aria-invalid={!!errors.name}
                                    />
                                </div>
                                {errors.name && <p className={errorText}>{errors.name}</p>}
                            </div>

                            <div>
                                <label htmlFor="contact-email" className="mb-2 block text-sm font-medium text-slate-300">Email</label>
                                <div className={field(!!errors.email)}>
                                    <MailIcon className="size-4 text-pink-500" />
                                    <input
                                        id="contact-email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        placeholder="you@example.com"
                                        className={input}
                                        value={form.email}
                                        onChange={handleChange}
                                        aria-invalid={!!errors.email}
                                    />
                                </div>
                                {errors.email && <p className={errorText}>{errors.email}</p>}
                            </div>

                            <div className="sm:col-span-2">
                                <label htmlFor="contact-topic" className="mb-2 block text-sm font-medium text-slate-300">Topic</label>
                                <div className={field(!!errors.topic)}>
                                    <TagIcon className="size-4 text-pink-500" />
                                    <select
                                        id="contact-topic"
                                        name="topic"
                                        className={`${input} cursor-pointer ${form.topic ? "" : "text-slate-500"}`}
                                        value={form.topic}
                                        onChange={handleChange}
                                        aria-invalid={!!errors.topic}
                                    >
                                        <option value="" disabled className="bg-slate-900">Choose a topic</option>
                                        {TOPICS.map(topic => (
                                            <option key={topic} value={topic} className="bg-slate-900 text-white">{topic}</option>
                                        ))}
                                    </select>
                                </div>
                                {errors.topic && <p className={errorText}>{errors.topic}</p>}
                            </div>

                            <div className="sm:col-span-2">
                                <label htmlFor="contact-message" className="mb-2 block text-sm font-medium text-slate-300">Message</label>
                                <div className={`${field(!!errors.message)} items-start`}>
                                    <textarea
                                        id="contact-message"
                                        name="message"
                                        rows={6}
                                        maxLength={MESSAGE_MAX}
                                        placeholder="Tell us how we can help..."
                                        className={`${input} resize-none`}
                                        value={form.message}
                                        onChange={handleChange}
                                        aria-invalid={!!errors.message}
                                    />
                                </div>
                                <div className="flex justify-between">
                                    <p className={errors.message ? errorText : "mt-1.5 text-xs text-transparent"}>
                                        {errors.message ?? "."}
                                    </p>
                                    <p className="mt-1.5 text-xs text-slate-500">{messageLength}/{MESSAGE_MAX}</p>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-pink-600 py-3 font-medium text-white transition hover:bg-pink-700 active:scale-[0.98] disabled:opacity-60 sm:w-max sm:px-10"
                        >
                            {submitting ? "Sending..." : "Send message"}
                            {!submitting && <SendIcon className="size-4" />}
                        </button>
                    </motion.form>
                </div>
            </div>
        </>
    );
}
