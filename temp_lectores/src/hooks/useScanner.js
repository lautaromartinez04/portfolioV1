import { useEffect, useRef, useCallback } from 'react';

export const useScanner = (onScan, options = { bufferTimeout: 200 }) => {
    const bufferRef = useRef('');
    const timeoutRef = useRef(null);

    const handleKeyDown = useCallback((e) => {
        // Ignore special keys if needed, or let them bubble up
        // The previous implementation had specific blocks for F-keys and Ctrl combos.
        // We should decide if we handle those here or outside.
        // Usually scanner hooks just handle the "typing".

        // Scanner input looks like typing followed by Enter.
        if (e.key === 'Enter') {
            if (bufferRef.current.length > 0) {
                onScan(bufferRef.current);
                bufferRef.current = '';
            }
        } else if (e.key.length === 1 && !e.ctrlKey && !e.altKey) {
            // It's a printable character
            bufferRef.current += e.key;

            // Clear buffer if too slow (manual typing vs scanner)
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            timeoutRef.current = setTimeout(() => {
                bufferRef.current = '';
            }, options.bufferTimeout);
        }
    }, [onScan, options.bufferTimeout]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);
};
