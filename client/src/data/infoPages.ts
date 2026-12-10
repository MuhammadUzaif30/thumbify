// Placeholder content for the simple pages linked from the footer.
// Replace the text here when the real content is ready; the layout lives in pages/InfoPage.tsx.

export interface IInfoSection {
    heading: string;
    body: string;
}

export interface IInfoPage {
    path: string;
    badge: string;
    title: string;
    intro: string;
    sections: IInfoSection[];
    cta?: { label: string; to: string };
    lastUpdated?: string;
}

export const infoPages: IInfoPage[] = [
    {
        path: "/support",
        badge: "Support",
        title: "How can we help?",
        intro: "Find quick answers to common questions about generating thumbnails, your account and your plan.",
        sections: [
            { heading: "Getting started", body: "Create an account, open the Generate page, describe your video and pick a style, aspect ratio and color scheme. Your thumbnail is ready in seconds." },
            { heading: "Generation limits", body: "Every account has a daily generation limit that resets at midnight UTC. If you reach it, you can generate again the next day." },
            { heading: "Account & login", body: "Having trouble logging in or managing your account? Send us a message and pick “Technical support” as the topic." },
        ],
        cta: { label: "Contact support", to: "/contact" },
    },
    {
        path: "/affiliate",
        badge: "Affiliate",
        title: "Earn with Thumblify",
        intro: "Love Thumblify? Share it with other creators and earn a commission for every paying customer you refer.",
        sections: [
            { heading: "How it works", body: "Sign up for the program, get your personal referral link and share it with your audience." },
            { heading: "What you earn", body: "Receive a recurring commission for every subscription made through your link. Details will be announced soon." },
            { heading: "Who can join", body: "Creators, educators and agencies that work with YouTube content are welcome to apply." },
        ],
        cta: { label: "Ask about the program", to: "/contact" },
    },
    {
        path: "/company",
        badge: "Company",
        title: "Built for creators",
        intro: "Thumblify helps YouTubers create eye-catching thumbnails in seconds, without needing design skills.",
        sections: [
            { heading: "Our mission", body: "Give every creator access to high-quality thumbnails, so they can spend more time making great videos." },
            { heading: "What we do", body: "We combine modern AI image generation with proven thumbnail styles to help videos stand out." },
        ],
    },
    {
        path: "/blogs",
        badge: "Blog",
        title: "Tips, guides & updates",
        intro: "Articles about thumbnail design, growing your channel and new Thumblify features.",
        sections: [
            { heading: "Coming soon", body: "Our first articles are on the way. Check back soon for tips on writing better titles and designing thumbnails that get clicked." },
        ],
    },
    {
        path: "/community",
        badge: "Community",
        title: "Join the community",
        intro: "Connect with other creators, share your thumbnails and get feedback.",
        sections: [
            { heading: "Share your work", body: "Show off thumbnails you made with Thumblify and see what others are creating." },
            { heading: "Learn together", body: "Swap ideas on styles, colors and titles that work for your niche." },
        ],
    },
    {
        path: "/careers",
        badge: "Careers",
        title: "Work with us",
        intro: "We're a small team building tools for creators. We don't have open roles right now, but we'd love to hear from you.",
        sections: [
            { heading: "Open positions", body: "There are no open positions at the moment. New roles will be listed here." },
        ],
        cta: { label: "Get in touch", to: "/contact" },
    },
    {
        path: "/about",
        badge: "About",
        title: "About Thumblify",
        intro: "Thumblify is an AI thumbnail generator that turns your video idea into a ready-to-use thumbnail.",
        sections: [
            { heading: "Why Thumblify", body: "Great thumbnails get more clicks, but designing them takes time. Thumblify does the heavy lifting so you can focus on your content." },
            { heading: "How it works", body: "Describe your video, choose a style, aspect ratio and color scheme, and let the AI generate a thumbnail you can download right away." },
        ],
        cta: { label: "Try it now", to: "/generate" },
    },
    {
        path: "/privacy",
        badge: "Legal",
        title: "Privacy Policy",
        intro: "This is placeholder text. The full privacy policy will be published here.",
        lastUpdated: "December 2026",
        sections: [
            { heading: "Information we collect", body: "When you create an account we store your name, email address and the thumbnails you generate." },
            { heading: "How we use it", body: "We use your information to run your account, generate thumbnails and keep the service secure." },
            { heading: "Cookies", body: "We use a session cookie to keep you logged in. It is removed when you log out or it expires." },
            { heading: "Contact", body: "Questions about your privacy? Reach us through the Contact us page." },
        ],
    },
    {
        path: "/terms",
        badge: "Legal",
        title: "Terms of Service",
        intro: "This is placeholder text. The full terms of service will be published here.",
        lastUpdated: "December 2026",
        sections: [
            { heading: "Using Thumblify", body: "By using Thumblify you agree to use it responsibly and not to generate unlawful or harmful content." },
            { heading: "Your content", body: "You are responsible for the titles and prompts you submit and for how you use the generated thumbnails." },
            { heading: "Limits", body: "Daily generation limits apply and may change over time." },
            { heading: "Changes", body: "We may update these terms. The date at the top of this page shows when they last changed." },
        ],
    },
];
