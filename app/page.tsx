import { LandingAiPromptDock } from "@/components/ui/landing-ai-prompt-dock";
import { LandingCapabilityCards } from "@/components/ui/landing-capability-cards";
import { LandingExploreSection } from "@/components/ui/landing-explore-section";
import { LandingFaqSection } from "@/components/ui/landing-faq-section";
import { LandingFeesSection } from "@/components/ui/landing-fees-section";
import { LandingFooter } from "@/components/ui/landing-footer";
import { LandingGetStarted } from "@/components/ui/landing-get-started";
import { LandingProtect } from "@/components/ui/landing-protect";
import { LandingQrShareSection } from "@/components/ui/landing-qr-share-section";
import { LandingStatsSection } from "@/components/ui/landing-stats-section";
import { LandingValuesSection } from "@/components/ui/landing-values-section";
import ResponsiveHeroBanner from "@/components/ui/responsive-hero-banner";
import { StudioDisplay02 } from "@/components/ui/studio-display-02";

export default function Home() {
  return (
    <main className="landing-protect bg-white">
      <LandingProtect />
      <ResponsiveHeroBanner />
      <LandingCapabilityCards />
      <LandingValuesSection />
      <LandingQrShareSection />
      <LandingExploreSection />
      {/* <LandingMobileSection /> — temporairement masquée */}
      <StudioDisplay02 />
      <LandingStatsSection />
      <LandingFeesSection />
      <LandingFaqSection />
      <LandingGetStarted />
      <LandingFooter />
      <LandingAiPromptDock />
    </main>
  );
}
