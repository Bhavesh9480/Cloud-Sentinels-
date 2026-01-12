
import React from 'react';

const QUERY = '(prefers-reduced-motion: no-preference)';

export const usePrefersReducedMotion = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(
      typeof window !== 'undefined' ? !window.matchMedia(QUERY).matches : false
  );
  
  React.useEffect(() => {
    const mediaQuery = window.matchMedia(QUERY);
    const listener = () => {
      setPrefersReducedMotion(!mediaQuery.matches);
    };
    mediaQuery.addEventListener('change', listener);
    return () => {
      mediaQuery.removeEventListener('change', listener);
    };
  }, []);
  
  return prefersReducedMotion;
};
