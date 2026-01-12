
import { useState, useEffect } from 'react';

const useCountUp = (end: number, duration: number = 500): number => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const startTime = Date.now();
    
    const animateCount = () => {
      const now = Date.now();
      const progress = Math.min(1, (now - startTime) / duration);
      const currentCount = Math.floor(progress * (end - start) + start);
      setCount(currentCount);

      if (progress < 1) {
        requestAnimationFrame(animateCount);
      }
    };

    requestAnimationFrame(animateCount);
    
    // Cleanup function
    return () => {
        // No specific cleanup needed for requestAnimationFrame
    };
  }, [end, duration]);

  return count;
};

export default useCountUp;
