
import { useRef, useState, useEffect, CSSProperties } from 'react';

const useParallax = (strength: number = 0.1) => {
    const ref = useRef<HTMLDivElement>(null);
    const [style, setStyle] = useState<CSSProperties>({});

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!ref.current) return;

            const { left, top, width, height } = ref.current.getBoundingClientRect();
            const x = (e.clientX - left - width / 2) * strength;
            const y = (e.clientY - top - height / 2) * strength;

            setStyle({
                transform: `translate3d(${x}px, ${y}px, 0)`
            });
        };

        const handleMouseLeave = () => {
            setStyle({
                transform: 'translate3d(0, 0, 0)'
            });
        };
        
        const element = ref.current;
        element?.addEventListener('mousemove', handleMouseMove);
        element?.addEventListener('mouseleave', handleMouseLeave);

        return () => {
            element?.removeEventListener('mousemove', handleMouseMove);
            element?.removeEventListener('mouseleave', handleMouseLeave);
        };
    }, [strength]);

    return { ref, style };
};

export default useParallax;
