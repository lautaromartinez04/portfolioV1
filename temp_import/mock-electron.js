
// Mock Electron API for Web Version
console.log("Mocking Electron API for Web");

window.electron = {
    ipcRenderer: {
        send: (channel, ...args) => {
            console.log(`[Mock Electron] send: ${channel}`, args);
        },
        on: (channel, listener) => {
            console.log(`[Mock Electron] on: ${channel}`);
            // Return a cleanup function if needed, or do nothing
            return () => { };
        },
        removeListener: (channel, listener) => {
            console.log(`[Mock Electron] removeListener: ${channel}`);
        },
        invoke: (channel, ...args) => {
            console.log(`[Mock Electron] invoke: ${channel}`, args);
            // Return dummy data based on channel if necessary for the app to "work"
            // specific Mocks can be added here
            return Promise.resolve(null);
        }
    }
};
