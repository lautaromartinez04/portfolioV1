export const getApiUrl = () => {
    const config = localStorage.getItem('api_config');
    if (config) {
        try {
            const { ip, port } = JSON.parse(config);
            return `http://${ip}:${port}`;
        } catch (e) {
            console.error("Invalid API config in localStorage", e);
        }
    }
    return 'http://192.168.0.25:8000'; // Default
};

export const getWsUrl = (deviceId) => {
    const config = localStorage.getItem('api_config');
    if (config) {
        try {
            const { ip, port } = JSON.parse(config);
            return `ws://${ip}:${port}/ws/device/${deviceId}`;
        } catch (e) {
            console.error("Invalid API config in localStorage", e);
        }
    }
    return `ws://192.168.0.25:8000/ws/device/${deviceId}`; // Default
};
