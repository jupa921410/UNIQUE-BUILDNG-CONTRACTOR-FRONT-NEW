import { useEffect } from 'react';
import { motion } from 'framer-motion';
import ServiceDetail from '../../components/ServiceDetail/ServiceDetail';
import Contact from '../../components/Contact/Contact';
import ProcessSteps from '../../components/ProcessSteps/ProcessSteps';
import ConceptHero from '../../components/ConceptHero/ConceptHero';
import bathroom from '../../assets/redesign/bathroom.webp';
import './SpecializedPage.css';
import SEO from '../../components/SEO/SEO';

export default function SpecializedPage() {
  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="specialized-page">
      <SEO
        title="Specialized Renovations in Tampa Bay | UBC"
        exactTitle
        description="Specialized kitchen, bathroom and flooring renovations in Tampa Bay, with coordinated finishes, layouts and licensed construction. CBC1268844."
      />
      <ConceptHero title="Specialized Kitchen, Bath and Flooring Renovations in Tampa Bay" label="Specialized renovations" description="From custom kitchens to carefully finished floors, discover the details that make your home uniquely yours." image={bathroom} imageAlt="Bathroom concept with a freestanding bathtub and custom finishes" cutout={false} />
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <ServiceDetail />
      </motion.div>

      <ProcessSteps serviceId="remodeling" />

      <Contact />
    </div>
  );
}
