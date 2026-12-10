import HeroSection from "../sections/HeroSection";
import StatsSection from "../sections/StatsSection";
import HowItWorksSection from "../sections/HowItWorksSection";
import FeaturesSection from "../sections/FeaturesSection";
import TestimonialSection from "../sections/TestimonialSection";
import PricingSection from "../sections/PricingSection";
import FAQSection from "../sections/FAQSection";
import ContactSection from "../sections/ContactSection";
import CTASection from "../sections/CTASection";

export default function HomePage() {
    return (
        <>
            <HeroSection />
            <StatsSection />
            <HowItWorksSection />
            <FeaturesSection />
            <TestimonialSection />
            <PricingSection />
            <FAQSection />
            <ContactSection />
            <CTASection />
        </>
    );
}
