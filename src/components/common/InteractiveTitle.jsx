import React, { useEffect, useRef } from 'react';


export const InteractiveTitle = ({ text, className = "", radius = 600 }) => {
    const containerRef = useRef(null);
    const charsRef = useRef([]);
    const requestRef = useRef();
    const startTimeRef = useRef(0);
    const mouseRef = useRef({ x: -1000, y: -1000 }); // Initialize far away

    useEffect(() => {
        startTimeRef.current = Date.now();
        // Reset refs array when text changes
        charsRef.current = charsRef.current.slice(0, text.length);

        const handleMouseMove = (e) => {
            mouseRef.current = { x: e.clientX, y: e.clientY };
        };

        const animate = () => {
            const time = (Date.now() - startTimeRef.current) / 1000; // Time in seconds

            charsRef.current.forEach((span, index) => {
                if (!span || !span.isConnected) return;

                const rect = span.getBoundingClientRect();
                if (rect.width === 0) return;

                const charCenterX = rect.left + rect.width / 2;
                const charCenterY = rect.top + rect.height / 2;

                // --- 1. Mouse Light Calculation ---
                const distMouse = Math.hypot(
                    mouseRef.current.x - charCenterX,
                    mouseRef.current.y - charCenterY
                );

                // Use prop radius
                const maxDistMouse = radius;
                let mouseIntensity = Math.max(0, 1 - distMouse / maxDistMouse);
                // Boost curve (sqrt)
                mouseIntensity = Math.pow(mouseIntensity, 0.5);

                // --- 2. Wave Animation Calculation ---
                // Speed: 2.0, Offset per char: 0.2
                // Sine wave oscillating between 0 and 1
                let wavePhase = (time * 3) - (index * 0.2);
                let waveVal = Math.sin(wavePhase);

                // Only positive peaks matter for the "shine"
                let waveIntensity = 0;
                if (waveVal > 0.5) {
                    // Remap 0.5..1 to 0..1
                    waveIntensity = (waveVal - 0.5) * 2;
                }

                // --- 3. Combine ---
                // Base dimness: 0.3
                const baseOpacity = 0.3;

                // Logic: Start with base. Add Wave. Add Mouse. Clamp to 1.
                // Adjusted to avoid "burning" (saturation):
                // Wave adds distinct brightness (0.5) but not blinding.
                // Mouse adds significant glow (0.5) but controlled.
                let totalOpacity = baseOpacity + (waveIntensity * 0.5) + (mouseIntensity * 0.5);
                totalOpacity = Math.min(1, totalOpacity);

                // Shadows follow similar logic
                const shadowStrength = Math.min(1, mouseIntensity + (waveIntensity * 0.5));
                const shadowColor = `rgba(255, 255, 255, ${shadowStrength})`;

                // Apply
                span.style.color = `rgba(255, 255, 255, ${totalOpacity})`;

                if (shadowStrength > 0.1) {
                    span.style.textShadow = `0 0 ${10 * shadowStrength}px ${shadowColor}, 0 0 ${20 * shadowStrength}px ${shadowColor}`;
                } else {
                    span.style.textShadow = 'none';
                }

                // Scale mostly by mouse, maybe slightly by wave
                const scale = 1 + (mouseIntensity * 0.1) + (waveIntensity * 0.05);
                span.style.transform = `scale(${scale})`;
            });

            requestRef.current = requestAnimationFrame(animate);
        };

        window.addEventListener('mousemove', handleMouseMove);
        requestRef.current = requestAnimationFrame(animate);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    }, [text, radius]);

    return (
        <h2 className={`${className} animated-title`} ref={containerRef} style={{ cursor: 'default', position: 'relative', zIndex: 50 }}>
            {text.split(" ").map((word, wIndex) => {
                // Calculate global index start for this word
                let globalIndexStart = 0;
                const words = text.split(" ");
                for (let i = 0; i < wIndex; i++) {
                    globalIndexStart += words[i].length + 1; // +1 for the space
                }

                return (
                    <span key={wIndex} className="title-word" style={{ display: 'inline-flex', whiteSpace: 'nowrap', marginRight: '0.25em' }}>
                        {word.split("").map((char, cIndex) => {
                            const currentIndex = globalIndexStart + cIndex;
                            return (
                                <span
                                    key={currentIndex}
                                    ref={el => charsRef.current[currentIndex] = el}
                                    className="title-char"
                                >
                                    {char}
                                </span>
                            );
                        })}
                    </span>
                );
            })}
        </h2>
    );
};
