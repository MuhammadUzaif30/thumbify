import { Route, Routes, useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import "./globals.css";
import LenisScroll from "./components/LenisScroll";
import Generate from "./pages/Generate";
import MyGeneration from "./pages/MyGeneration";
import YtPreview from "./pages/YtPreview";
import Login from "./components/Login";
import Contact from "./pages/Contact";
import InfoPage from "./pages/InfoPage";
import PricingPage from "./pages/PricingPage";
import { infoPages } from "./data/infoPages";
import NotFound from "./pages/NotFound";
import Billing from "./pages/Billing";
import ScrollExtras from "./components/ScrollExtras";
import { useEffect } from "react";
import {Toaster} from 'react-hot-toast'

export default function App() {
    const {pathname} = useLocation()
    useEffect(() => {
        window.scrollTo(0,0)
    },[pathname])
    return (
        <>
            <Toaster
                toastOptions={{
                    style: { background: "#18181b", color: "#f4f4f5", border: "1px solid rgba(255,255,255,0.1)" },
                    success: { iconTheme: { primary: "#db2777", secondary: "#fff" } },
                }}
            />
            <LenisScroll />
            <ScrollExtras />
            <Navbar />
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/generate" element={<Generate />} />
                <Route path="/generate/:id" element={<Generate />} />
                <Route path="/my-generation" element={<MyGeneration />} />
                <Route path="/preview" element={<YtPreview />} />
                <Route path="/login" element={<Login />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/billing" element={<Billing />} />
                {infoPages.map(page => (
                    <Route key={page.path} path={page.path} element={<InfoPage page={page} />} />
                ))}
                <Route path="*" element={<NotFound />} />
            </Routes>
            <Footer />
        </>
    );
}