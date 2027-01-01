// Files on disk, behind one interface. The browser uses its own pickers; the
// Rust app asks its shell. Callers never know which.
//
//   store.ts ──► FileGateway ──┬─► files-browser.ts  (pickers, downloads)
//                              └─► files-tauri.ts    (Rust commands)
import { browserGateway } from "./files-browser.js";
import { tauriGateway } from "./files-tauri.js";
/** The gateway for a host: the Rust shell when it is there, else the browser. */
export function chooseGateway(host) {
    const tauri = host.__TAURI__;
    if (!tauri) {
        return browserGateway;
    }
    return tauriGateway(tauri.core.invoke);
}
let gateway = null;
export function fileGateway() {
    gateway ??= chooseGateway(globalThis);
    return gateway;
}
//# sourceMappingURL=files.js.map