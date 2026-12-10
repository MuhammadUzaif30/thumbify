import SoftBackdop from "../components/SoftBackdop";
import PricingSection from "../sections/PricingSection";

// Reuses the home page's pricing section as its own page.
export default function PricingPage() {
    return (
        <>
            <SoftBackdop />
            <div className="min-h-screen pt-16">
                <PricingSection />
            </div>
        </>
    );
}
