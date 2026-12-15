'use client';

import IconSprite from './components/IconSprite';
import MenuProvider from './components/MenuProvider';
import StoreProvider from './components/StoreProvider';
import Hero from './components/Hero';
import TrustStrip from './components/TrustStrip';
import BundleBuilder from './components/BundleBuilder';
import HowItWorks from './components/HowItWorks';
import Agents from './components/Agents';
import Claims from './components/Claims';
import Faq from './components/Faq';
import QuoteForm from './components/QuoteForm';
import Footer from './components/Footer';
import MenuOverlay from './components/MenuOverlay';
import RevealObserver from './components/RevealObserver';
import { useLanguage } from './i18n/LanguageProvider';

export default function HomePage() {
  const { copy } = useLanguage();

  return (
    <MenuProvider>
      <StoreProvider>
        <a className="skip-link" href="#main">{copy.common.skipToContent}</a>
        <IconSprite />
        <Hero />
        <main id="main">
          <TrustStrip />
          <BundleBuilder />
          <HowItWorks />
          <Agents />
          <Claims />
          <Faq />
          <QuoteForm />
        </main>
        <Footer />
        <MenuOverlay />
        <RevealObserver />
      </StoreProvider>
    </MenuProvider>
  );
}
