const { app, BrowserWindow, globalShortcut, ipcMain } = require('electron');

const path = require('path');

let mainWindow;


function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1024,
        height: 768,
        kiosk: false, // Disable native kiosk to allow better focus control
        fullscreen: true, // Use fullscreen instead
        alwaysOnTop: true,
        focusable: true, // Explicitly allow focus
        icon: path.join(__dirname, '../public/vite.ico'), // Set Window Icon
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            webSecurity: false
        }
    });

    // Ensure it shows on all workspaces (virtual desktops)
    mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

    // Force focus when ready to show
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        mainWindow.focus();
        mainWindow.setAlwaysOnTop(true, 'screen-saver');
    });

    // Aggressively reclaim focus if lost
    // Aggressively reclaim focus if lost
    mainWindow.on('blur', () => {
        // Only reclaim focus if the application itself has lost focus
        if (!BrowserWindow.getFocusedWindow() && mainWindow && !mainWindow.isDestroyed()) {
            console.log("Blur detected! Executing focus steal...");
            mainWindow.minimize();
            mainWindow.restore();
            mainWindow.setAlwaysOnTop(true, 'screen-saver');
            mainWindow.setFullScreen(true);
            mainWindow.show();
            mainWindow.focus();
        }
    });

    // Aggressive Focus & "Click" Pulse (every 500ms)
    setInterval(() => {
        if (mainWindow && !mainWindow.isDestroyed()) {
            // Check if our window is focused
            if (!mainWindow.isFocused()) {
                console.log("Watchdog: Main Window lost focus. Reclaiming...");

                // Re-assert always on top
                mainWindow.setAlwaysOnTop(true, 'screen-saver');
                if (!mainWindow.isFullScreen()) mainWindow.setFullScreen(true);

                // Bring to front
                mainWindow.moveTop();
                mainWindow.show();
                mainWindow.focus();

                // Simulate a physical click to trick OS focus stealing prevention
                try {
                    mainWindow.webContents.sendInputEvent({ type: 'mouseDown', x: 1, y: 1, button: 'left', clickCount: 1 });
                    mainWindow.webContents.sendInputEvent({ type: 'mouseUp', x: 1, y: 1, button: 'left', clickCount: 1 });
                } catch (e) {
                    // console.log("Error simulating click:", e);
                }
            }
        }
    }, 500);

    const isDev = !app.isPackaged;

    if (isDev) {
        mainWindow.loadURL('http://localhost:3031');
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    // F5 to toggle Frame/Fullscreen (Minimize workaround since kiosks usually just need to exit fullscreen to debug)
    globalShortcut.register('F5', () => {
        if (mainWindow.isFullScreen()) {
            mainWindow.setFullScreen(false);
        } else {
            mainWindow.setFullScreen(true);
        }
    });

    // F12 to open DevTools
    globalShortcut.register('F12', () => {
        if (mainWindow) mainWindow.webContents.toggleDevTools();
    });
}

app.whenReady().then(() => {
    createWindow();



    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
