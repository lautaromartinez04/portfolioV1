// Helper to generate a random fake scan
const generateFakeScan = () => {
    const products = [
        { desc: 'COCA COLA 2.25L (DEMO)', price: 2500, type: 'OFERTA' },
        { desc: 'GALLETITAS OREO (DEMO)', price: 1200, type: 'PROMO' },
        { desc: 'ARROZ GALLO (DEMO)', price: 890, type: 'NORMAL' },
        { desc: 'VINO RUTINI (DEMO)', price: 15500, type: 'PQUIEBRE' },
        { desc: 'YERBA MATE (DEMO)', price: 4500, type: 'NORMAL' },
        { desc: 'LECHE ENTERA (DEMO)', price: 1100, type: 'NORMAL' },
    ];
    const readers = ['Lector Entrada', 'Lector Pasillo', 'Lector Carnicería', 'Lector Caja 1', 'Lector Demo'];

    const prod = products[Math.floor(Math.random() * products.length)];
    const reader = readers[Math.floor(Math.random() * readers.length)];
    const barcode = Math.floor(100000 + Math.random() * 900000).toString();

    return {
        type: 'scan_event',
        id: Date.now(),
        timestamp: new Date().toISOString(),
        barcode: barcode,
        device_name: reader,
        product: {
            // Flatten product structure for dashboard or keep as is?
            // Dashboard expects: product: { descripcion, precio, tipo_accion, error? }
            descripcion: prod.desc,
            precio: prod.price,
            tipo_accion: prod.type
        }
    };
};

export class MockWebSocket {
    constructor(url) {
        console.log('[MockWS] Connecting to:', url);
        this.url = url;
        this.readyState = WebSocket.CONNECTING;
        this.onopen = null;
        this.onmessage = null;
        this.onclose = null;

        // Simulate connection delay
        setTimeout(() => {
            this.readyState = WebSocket.OPEN;
            if (this.onopen) this.onopen();
            console.log('[MockWS] Connected');

            // Start sending fake scans periodically
            this.interval = setInterval(() => {
                if (this.onmessage) {
                    const scan = generateFakeScan();
                    // Dashboard expects event.data to be stringified JSON
                    this.onmessage({ data: JSON.stringify(scan) });
                }
            }, 5000 + Math.random() * 5000); // Every 5-10s

        }, 500);
    }

    send(data) {
        console.log('[MockWS] Sending data:', data);
        // Optional: If we want to simulate an echo or broadcast, we could trigger onmessage here
        // But for now, just fixing the crash is enough.
        // potentially parse data and if it is a scan_event, maybe "broadcast" it?
        // verifying if we need to loop it back? Usually server broadcasts back.
        // Let's loop it back so the sender (if it listens) gets it, 
        // BUT ReaderScreen uses local state for display.
        // Admin listens.
        // Since Reader and Admin are separate pages (instances in Router), they share the same JS context only if loaded together but they navigate.
        // Actually, if I open "Ver Admin" in one tab and "Ver Lector" in another, they don't share memory.
        // If I use the same window, I navigate away.
        // So sharing data between Reader and Admin is impossible without LocalStorage or BroadcastChannel.
        // For the demo "Ver Admin" has its own Fake Scans (interval).
        // "Ver Lector" has its own interaction.
        // So just logging is fine.
    }

    close() {
        console.log('[MockWS] Closing');
        if (this.interval) clearInterval(this.interval);
        this.readyState = WebSocket.CLOSED;
        if (this.onclose) this.onclose();
    }
}
