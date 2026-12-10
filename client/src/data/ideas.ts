// Sample video ideas used by the "Try an idea" chips and the "Surprise me" button on the Generate page.
export interface IIdea {
    title: string;
    prompt?: string;
}

export const ideas: IIdea[] = [
    { title: "I Tried Waking Up at 5AM for 30 Days", prompt: "sunrise over a city, alarm clock, surprised expression" },
    { title: "10 Tips for Better Sleep", prompt: "cozy bedroom at night, moonlight, calm mood" },
    { title: "Building a Gaming PC Under $500", prompt: "glowing RGB computer parts on a desk" },
    { title: "The Easiest Pasta Recipe Ever", prompt: "steaming bowl of pasta, fresh basil, rustic kitchen" },
    { title: "How I Learned to Code in 6 Months", prompt: "laptop with code on screen, coffee, late night study" },
    { title: "Exploring the Most Remote Island on Earth", prompt: "turquoise water, tiny island, drone view" },
    { title: "Beginner Home Workout – No Equipment", prompt: "person mid-workout in a bright living room" },
    { title: "iPhone vs Android: The Honest Truth", prompt: "two phones facing off, dramatic lighting" },
    { title: "I Saved $10,000 in One Year", prompt: "stack of cash, piggy bank, upward chart" },
    { title: "Top 5 Hidden Gems in Tokyo", prompt: "neon Tokyo street at night, lanterns" },
];
