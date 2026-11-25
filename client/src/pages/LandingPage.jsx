import LandingHeader from '../components/landing/LandingHeader';
import LandingHero from '../components/landing/LandingHero';
import LandingFeatures from '../components/landing/LandingFeatures';
import LandingBento from '../components/landing/LandingBento';
import LandingHowItWorks from '../components/landing/LandingHowItWorks';
import LandingFaq from '../components/landing/LandingFaq';
import LandingFooter from '../components/landing/LandingFooter';

// Condensed from PROJECT-SPEC.md §5 at the owner's request ("too long"):
// "Three ways" + feature showcases are one tabbed section; the community invitation
// lives in the final call-to-action band. Not yet included, by design:
// - Featured recipes carousel: added once mock recipe data exists (hidden when there are no recipes).
// - Statistics band and testimonials: shown only when real data exists.
export default function LandingPage() {
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="corner-glow" aria-hidden="true" />
      <LandingHeader />
      <main id="main" className="relative z-10">
        <LandingHero />
        <LandingFeatures />
        <LandingBento />
        <LandingHowItWorks />
        <LandingFaq />
      </main>
      <LandingFooter />
    </div>
  );
}
