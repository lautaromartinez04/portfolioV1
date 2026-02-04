import { resolve } from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    root: 'src/renderer',
    base: './',
    publicDir: 'public', // relative to root (src/renderer/public) - wait, renderer doesn't have public?
    // Check structure: src/renderer/index.html lives there.
    build: {
        outDir: '../../../dist-web', // temp_import/dist-web
        emptyOutDir: true,
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'src/renderer/index.html')
            }
        }
    },
    resolve: {
        alias: {
            '@renderer': resolve(__dirname, 'src/renderer/src')
        }
    },
    plugins: [
        react(),
        {
            name: 'inject-mock-script',
            transformIndexHtml(html) {
                const mockCode = `
            <script>
            console.log("Injecting Mock Electron");
            window.electron = {
              ipcRenderer: {
                send: (c, ...a) => console.log('[Mock send]', c, a),
                on: (c, l) => { console.log('[Mock on]', c); return () => {}; },
                removeListener: () => {},
                invoke: (c, ...a) => {
                    console.log('[Mock invoke]', c, a);
                    return Promise.resolve([]);
                }
              }
            };
            window.api = {};
            </script>
            `;
                return html.replace('<head>', '<head>' + mockCode);
            }
        }
    ]
})
