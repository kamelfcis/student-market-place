import HeroSection from '../components/landing/HeroSection'
import StatsSection from '../components/landing/StatsSection'
import CategoriesSection from '../components/landing/CategoriesSection'
import FeaturedProducts from '../components/landing/FeaturedProducts'
import HowItWorks from '../components/landing/HowItWorks'
import TestimonialsSection from '../components/landing/TestimonialsSection'
import CTASection from '../components/landing/CTASection'

export default function LandingPage() {
  return (
    <div className="page-enter">
      <HeroSection />
      <StatsSection />
      <CategoriesSection />
      <FeaturedProducts />
      <HowItWorks />
      <TestimonialsSection />
      <CTASection />
    </div>
  )
}
