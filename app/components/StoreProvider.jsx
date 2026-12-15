'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';

/* Plan order matches the bundle canvas DOM order. */
export const PLANS = [
  { id: 'home', name: 'Home', price: 89, icon: 'i-home', x: '39.6%', y: '0%' },
  { id: 'auto', name: 'Auto', price: 74, icon: 'i-car', x: '76%', y: '19.1%' },
  { id: 'boat', name: 'Boat', price: 42, icon: 'i-boat', x: '79.2%', y: '40.4%' },
  { id: 'business', name: 'Business', price: 128, icon: 'i-briefcase', x: '72.1%', y: '61.7%' },
  { id: 'life', name: 'Life', price: 31, icon: 'i-heart', x: '39.6%', y: '83%' },
  { id: 'motorcycle', name: 'Motorcycle', price: 26, icon: 'i-bike', x: '7.7%', y: '61.7%' },
  { id: 'flood', name: 'Flood', price: 47, icon: 'i-waves', x: '0%', y: '40.4%' },
  { id: 'umbrella', name: 'Umbrella', price: 18, icon: 'i-umbrella', x: '3.8%', y: '19.1%' },
];

const ALL_IDS = PLANS.map((plan) => plan.id);

const StoreContext = createContext(null);

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

export default function StoreProvider({ children }) {
  const [selected, setSelected] = useState(ALL_IDS);
  // One-shot request for the quote panel: { type: 'bundle' } or { type: 'agent', agent }. A fresh object re-triggers the sync.
  const [quoteIntent, setQuoteIntent] = useState(null);

  const togglePlan = useCallback((id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }, []);

  const ensurePlan = useCallback((id) => {
    setSelected((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const resetBundle = useCallback(() => setSelected(ALL_IDS), []);
  const requestBundleQuote = useCallback(() => setQuoteIntent({ type: 'bundle' }), []);
  const requestAgent = useCallback((agent) => setQuoteIntent({ type: 'agent', agent }), []);

  const value = useMemo(
    () => ({ selected, togglePlan, ensurePlan, resetBundle, quoteIntent, requestBundleQuote, requestAgent }),
    [selected, togglePlan, ensurePlan, resetBundle, quoteIntent, requestBundleQuote, requestAgent],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
