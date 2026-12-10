import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import SoftBackdop from "../components/SoftBackdop";
import PricingSection from "../sections/PricingSection";

// Reuses the home page's pricing section as its own page.
export default function PricingPage() {
    const [searchParams, setSearchParams] = useSearchParams();

    // Stripe sends people back here with ?checkout=cancelled if they leave checkout
    useEffect(() => {
        if (searchParams.get("checkout") === "cancelled") {
            toast("Checkout cancelled. You haven't been charged.", { icon: "👋" });
            setSearchParams({}, { replace: true });
        }
    }, [searchParams, setSearchParams]);

    return (
        <>
            <SoftBackdop />
            <div className="min-h-screen pt-16">
                <PricingSection />
            </div>
        </>
    );
}
