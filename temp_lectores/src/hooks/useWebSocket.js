import { useEffect, useRef, useState, useCallback } from 'react';
import { APP_CONSTANTS } from '../config/constants';

export const useWebSocket = (url, deviceId, onMessage) => {
    const [connected, setConnected] = useState(false);
    const [retryCount, setRetryCount] = useState(0);
    const wsRef = useRef(null);

    // Keep onMessage fresh without triggering effect
    const onMessageRef = useRef(onMessage);
    useEffect(() => { onMessageRef.current = onMessage; }, [onMessage]);

    useEffect(() => {
        if (!url || !deviceId) return;

        console.log(`Connecting to WS: ${url} (Attempt ${retryCount})`);
        const ws = new WebSocket(url);
        wsRef.current = ws;
        let heartbeatInterval = null;

        ws.onopen = () => {
            console.log("WS Connected");
            setConnected(true);
            ws.send(JSON.stringify({ type: 'identify', name: `Reader ${deviceId}` }));

            heartbeatInterval = setInterval(() => {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({ type: 'heartbeat' }));
                }
            }, APP_CONSTANTS.CONNECTIVITY.HEARTBEAT_INTERVAL);
        };

        ws.onclose = () => {
            console.log("WS Closed");
            setConnected(false);
            if (heartbeatInterval) clearInterval(heartbeatInterval);

            // Auto-reconnect after delay
            setTimeout(() => {
                setRetryCount(prev => prev + 1);
            }, APP_CONSTANTS.CONNECTIVITY.RECONNECT_DELAY);
        };

        ws.onerror = (err) => {
            console.error("WS Error:", err);
            ws.close();
        };

        ws.onmessage = (e) => {
            try {
                const m = JSON.parse(e.data);
                if (onMessageRef.current) onMessageRef.current(m);
            } catch (err) {
                console.error("WS Parse Error:", err);
            }
        };

        return () => {
            if (wsRef.current) {
                // Remove listeners to avoid double-triggers on cleanup
                wsRef.current.onclose = null;
                wsRef.current.close();
            }
            if (heartbeatInterval) clearInterval(heartbeatInterval);
        };
    }, [url, deviceId, retryCount]);

    const sendMessage = useCallback((data) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify(data));
        } else {
            console.warn("WebSocket not connected, cannot send message");
        }
    }, []);

    return { connected, sendMessage };
};
