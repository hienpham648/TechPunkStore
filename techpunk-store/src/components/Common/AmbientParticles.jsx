import React, { useEffect, useMemo, useState } from 'react';

const PARTICLE_TYPES = [
    {
        id: 'snow',
        symbols: ['\u2744', '\u2726', '\u2022'],
        colors: ['#ffffff', '#e0f2fe', '#c4b5fd'],
    },
    {
        id: 'leaf',
        symbols: ['\uD83C\uDF42', '\uD83C\uDF41'],
        colors: ['#f97316', '#f59e0b', '#a855f7'],
    },
];

const getPageHeight = () => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return 1200;

    return Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
        window.innerHeight
    );
};

const createParticle = (index, type) => {
    const symbol = type.symbols[Math.floor(Math.random() * type.symbols.length)];
    const color = type.colors[Math.floor(Math.random() * type.colors.length)];
    const size = type.id === 'leaf'
        ? 28 + Math.random() * 16
        : 18 + Math.random() * 14;

    return {
        id: `${Date.now()}-${index}-${Math.random()}`,
        symbol,
        color,
        left: Math.random() * 100,
        drift: -80 + Math.random() * 160,
        duration: 16 + Math.random() * 10,
        delay: Math.random() * 4,
        size,
        opacity: 0.55 + Math.random() * 0.35,
        rotate: Math.random() * 360,
    };
};

const AmbientParticles = () => {
    const [particles, setParticles] = useState([]);
    const [pageHeight, setPageHeight] = useState(getPageHeight);
    const activeType = useMemo(
        () => PARTICLE_TYPES[Math.floor(Math.random() * PARTICLE_TYPES.length)],
        []
    );

    useEffect(() => {
        let clearTimer;

        const updatePageHeight = () => {
            setPageHeight(getPageHeight());
        };

        const runBurst = () => {
            const nextHeight = getPageHeight();
            setPageHeight(nextHeight);

            const amount = 24 + Math.floor(Math.random() * 18);
            setParticles(Array.from({ length: amount }, (_, index) => createParticle(index, activeType)));

            window.clearTimeout(clearTimer);
            clearTimer = window.setTimeout(() => setParticles([]), 28000);
        };

        const firstBurst = window.setTimeout(runBurst, 2500 + Math.random() * 4500);
        const interval = window.setInterval(runBurst, 45000 + Math.random() * 30000);

        window.addEventListener('resize', updatePageHeight);
        window.addEventListener('load', updatePageHeight);

        return () => {
            window.clearTimeout(firstBurst);
            window.clearInterval(interval);
            window.clearTimeout(clearTimer);
            window.removeEventListener('resize', updatePageHeight);
            window.removeEventListener('load', updatePageHeight);
        };
    }, [activeType]);

    if (particles.length === 0) return null;

    return (
        <div
            className="pointer-events-none absolute left-0 top-0 z-[45] w-full overflow-hidden"
            style={{ height: `${pageHeight}px` }}
            aria-hidden="true"
        >
            {particles.map((particle) => (
                <span
                    key={particle.id}
                    className="ambient-particle"
                    style={{
                        '--left': `${particle.left}vw`,
                        '--drift': `${particle.drift}px`,
                        '--duration': `${particle.duration}s`,
                        '--delay': `${particle.delay}s`,
                        '--size': `${particle.size}px`,
                        '--opacity': particle.opacity,
                        '--rotate': `${particle.rotate}deg`,
                        '--fall-distance': `${pageHeight + 120}px`,
                        color: particle.color,
                    }}
                >
                    {particle.symbol}
                </span>
            ))}
        </div>
    );
};

export default AmbientParticles;
