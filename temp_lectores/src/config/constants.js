export const APP_CONSTANTS = {
    // Animation Durations (ms)
    DURATION: {
        NORMAL: 3000,
        PROMO: 4000,
        OFFER: 4000,
        BULK: 6000, // PQUIEBRE
        BOX: 6000   // CAJA_CERRADA
    },

    // Connection Intervals (ms)
    CONNECTIVITY: {
        HEARTBEAT_INTERVAL: 5000,
        RECONNECT_DELAY: 3000,
        VIDEO_POLLING_INTERVAL: 60000,
        API_CHECK_INTERVAL: 5 * 60 * 1000 // 5 minutes retry
    },

    // System
    SYSTEM: {
        RELOAD_INTERVAL: 60 * 60 * 1000, // 1 hour
        VIDEO_STUCK_THRESHOLD: 15,       // Seconds
        VIDEO_CHECK_INTERVAL: 1000,
        FOCUS_CHECK_INTERVAL: 2000
    }
};
