import { Footer } from '@/components/landing/footer'
import { Hero } from '@/components/landing/hero'
import { LandingNav } from '@/components/landing/landing-nav'
import {
  CallToAction,
  FeaturedMentors,
  HowItWorks,
  PopularSkills,
  Testimonials,
} from '@/components/landing/sections'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <LandingNav />

      <main>
        {/* Hero section with background image */}
        <Hero />

        {/* Main landing page sections */}
        <HowItWorks />
        <PopularSkills />
        <FeaturedMentors />
        <Testimonials />
        <CallToAction />
      </main>

      <Footer />
    </div>
  )
}