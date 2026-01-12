
import React, { useRef, useEffect, useState } from 'react';
import { useMousePosition } from '../hooks/useMousePosition.ts';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.ts';
import * as CyberIcons from './icons/CybersecurityIcons.tsx';

interface Element {
    id: string;
    Icon: React.FC<any>;
    x: number;
    y: number;
    vx: number;
    vy: number;
    mass: number;
    anchorX: number;
    anchorY: number;
    color: string;
    size: number;
}

const ICONS = [
    { id: 'shield', Icon: CyberIcons.ShieldIcon, mass: 1.8, color: 'var(--glow-cyan)', size: 80 },
    { id: 'lock', Icon: CyberIcons.LockIcon, mass: 1.4, color: 'var(--glow-green)', size: 60 },
    { id: 'cloud', Icon: CyberIcons.CloudAlertIcon, mass: 2.2, color: 'var(--glow-purple)', size: 90 },
    { id: 'bug', Icon: CyberIcons.BugIcon, mass: 1.2, color: 'var(--glow-cyan)', size: 50 },
    { id: 'radar', Icon: CyberIcons.RadarIcon, mass: 2.5, color: 'var(--glow-green)', size: 120 },
    { id: 'terminal', Icon: CyberIcons.TerminalIcon, mass: 1.6, color: 'var(--glow-purple)', size: 70 },
    { id: 'firewall', Icon: CyberIcons.FirewallIcon, mass: 2.8, color: 'var(--glow-cyan)', size: 100 },
    { id: 'apiKey', Icon: CyberIcons.ApiKeyIcon, mass: 1.3, color: 'var(--glow-green)', size: 55 },
    { id: 'database', Icon: CyberIcons.DatabaseIcon, mass: 2.0, color: 'var(--glow-purple)', size: 75 },
    { id: 'userGroup', Icon: CyberIcons.UserGroupIcon, mass: 1.7, color: 'var(--glow-cyan)', size: 85 },
];

const ParallaxBackground: React.FC = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const elementsRef = useRef<Element[]>([]);
    const animationFrameRef = useRef<number>();
    const mousePos = useMousePosition();
    const prefersReducedMotion = usePrefersReducedMotion();

    // Initialize elements on mount
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        elementsRef.current = ICONS.map(icon => {
            const angle = Math.random() * Math.PI * 2;
            const radius = (Math.random() * 0.3 + 0.2) * Math.min(container.clientWidth, container.clientHeight);
            const x = container.clientWidth / 2 + Math.cos(angle) * radius;
            const y = container.clientHeight / 2 + Math.sin(angle) * radius;
            return {
                ...icon,
                x,
                y,
                vx: 0,
                vy: 0,
                anchorX: x,
                anchorY: y,
            };
        });
    }, []);


    useEffect(() => {
        if (prefersReducedMotion) {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
            return;
        }

        const animate = () => {
            elementsRef.current = elementsRef.current.map(el => {
                // Mouse repulsion force
                const dxMouse = el.x - mousePos.x;
                const dyMouse = el.y - mousePos.y;
                const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
                const repelForce = Math.max(0, 200 - distMouse);
                const angleMouse = Math.atan2(dyMouse, dxMouse);
                const repelX = Math.cos(angleMouse) * repelForce;
                const repelY = Math.sin(angleMouse) * repelForce;

                // Spring force to anchor
                const dxAnchor = el.x - el.anchorX;
                const dyAnchor = el.y - el.anchorY;
                const springForce = 0.01; // Stiffness
                const springX = -dxAnchor * springForce;
                const springY = -dyAnchor * springForce;
                
                // Total force
                const fx = (springX + repelX) / el.mass;
                const fy = (springY + repelY) / el.mass;
                
                // Update velocity
                let vx = el.vx + fx;
                let vy = el.vy + fy;

                // Damping (resistance)
                const damping = 0.92;
                vx *= damping;
                vy *= damping;

                // Update position
                const x = el.x + vx;
                const y = el.y + vy;

                return { ...el, x, y, vx, vy };
            });

            // Update DOM element styles
            const container = containerRef.current;
            if (container) {
                elementsRef.current.forEach((el, index) => {
                    const elNode = container.children[index] as HTMLElement;
                    if (elNode) {
                        elNode.style.transform = `translate3d(${el.x - el.size/2}px, ${el.y - el.size/2}px, 0)`;
                    }
                });
            }

            animationFrameRef.current = requestAnimationFrame(animate);
        };
        
        animationFrameRef.current = requestAnimationFrame(animate);

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [mousePos, prefersReducedMotion]);

    return (
        <div ref={containerRef} className="absolute inset-0 w-full h-full pointer-events-none">
            {ICONS.map(({ id, Icon, color, size }) => (
                <div
                    key={id}
                    className="absolute cyber-glow"
                    style={{
                        color,
                        width: size,
                        height: size,
                        opacity: 0.5,
                        willChange: 'transform',
                    }}
                >
                    <Icon />
                </div>
            ))}
        </div>
    );
};

export default ParallaxBackground;