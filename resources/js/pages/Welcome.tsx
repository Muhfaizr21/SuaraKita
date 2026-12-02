import { Head } from '@inertiajs/react';

import { DarkBentoSection } from '../components/landing/DarkBentoSection';
import { FeaturesWhiteSection } from '../components/landing/FeaturesWhiteSection';
import { FooterSection } from '../components/landing/FooterSection';
import { HeroSection } from '../components/landing/HeroSection';
import { Navbar } from '../components/landing/Navbar';
import { TestimonialsSection } from '../components/landing/TestimonialsSection';

interface Props {
    laravelVersion: string;
}

export default function Welcome({ laravelVersion }: Props) {
    return (
        <>
            <Head title="SuaraKita: Platform Voting SaaS Berbasis Token Email" />
            <div className="min-h-screen bg-white text-black">
                <Navbar />
                <main>
                    <HeroSection />
                    <DarkBentoSection />
                    <FeaturesWhiteSection />
                    <TestimonialsSection />
                </main>
                <FooterSection laravelVersion={laravelVersion} />
            </div>
        </>
    );
}
