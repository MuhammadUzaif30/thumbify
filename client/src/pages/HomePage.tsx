import HeroSection from "../sections/HeroSection";
import StatsSection from "../sections/StatsSection";
import HowItWorksSection from "../sections/HowItWorksSection";
import FeaturesSection from "../sections/FeaturesSection";
import ShowcaseSection from "../sections/ShowcaseSection";
import PricingSection from "../sections/PricingSection";
import FAQSection from "../sections/FAQSection";
import CTASection from "../sections/CTASection";

export default function HomePage() {
    return (
        <>
            <HeroSection />
            <StatsSection />
            <HowItWorksSection />
            <ShowcaseSection />
            <FeaturesSection />
            <PricingSection />
            <FAQSection />
            <CTASection />
        </>
    );
}
