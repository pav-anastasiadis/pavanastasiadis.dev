// The board file format. A board is saved as its objects, never as pixels.
export const BOARD_FORMAT = "whiteboard-board";
export const BOARD_VERSION = 4;
let idCounter = 0;
export function newId() {
    idCounter += 1;
    return Date.now().toString(36) + "-" + idCounter.toString(36) + "-" + Math.random().toString(36).slice(2, 6);
}
export function newLayer(name) {
    return { id: newId(), name, visible: true, locked: false, objects: [] };
}
export function newBoard() {
    return { format: BOARD_FORMAT, version: BOARD_VERSION, layers: [newLayer("Layer 1")] };
}
//# sourceMappingURL=types.js.map