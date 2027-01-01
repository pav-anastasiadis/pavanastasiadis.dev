// Saving and loading. Three places:
//  - pen settings in localStorage, so the pens are the same on every board
//  - the board being worked on in IndexedDB, so a reload loses nothing
//  - board files on disk, one bundle per board
import { CORNERS, MAX_INFO_ROWS, MAX_INFO_TEXT } from "./blueprint.js";
import { BOARD_FORMAT, BOARD_VERSION } from "./types.js";
import { isZip, readZip, writeZip } from "./zip.js";
import { fileGateway } from "./files.js";
const PENS_KEY = "whiteboard.pens.v1";
const DB_NAME = "whiteboard";
const DB_STORE = "boards";
const PICTURE_STORE = "pictures";
const AUTOSAVE_KEY = "autosave";
export const FILE_EXTENSION = ".board";
const BOARD_ENTRY = "board.json";
const PICTURE_TYPES = {
    png: "image/png",
    jpg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    bmp: "image/bmp",
};
/** The file extension to store a pasted picture under, from its type. */
export function pictureExtension(mimeType) {
    for (const [extension, type] of Object.entries(PICTURE_TYPES)) {
        if (type === mimeType)
            return extension;
    }
    return "png";
}
// ---- Pen settings ----------------------------------------------------------
export function loadPenSettings() {
    try {
        const raw = localStorage.getItem(PENS_KEY);
        if (!raw)
            return null;
        const data = JSON.parse(raw);
        if (!Array.isArray(data.pens) || data.pens.length !== 4)
            return null;
        for (const pen of data.pens) {
            if (typeof pen.color !== "string" || typeof pen.width !== "number")
                return null;
        }
        return data;
    }
    catch {
        return null;
    }
}
export function savePenSettings(settings) {
    try {
        localStorage.setItem(PENS_KEY, JSON.stringify(settings));
    }
    catch {
        // Storage can be blocked or full. The pens still work for this visit.
    }
}
// ---- The board format ------------------------------------------------------
function isNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
}
function checkObject(object) {
    if (!object || typeof object.id !== "string")
        throw new Error("The board has a damaged object.");
    if (object.type === "stroke") {
        const ok = typeof object.color === "string" &&
            isNumber(object.width) &&
            Array.isArray(object.points) &&
            object.points.length >= 3 &&
            object.points.length % 3 === 0 &&
            object.points.every(isNumber);
        if (!ok)
            throw new Error("The board has a damaged stroke.");
    }
    else if (object.type === "image") {
        const ok = isNumber(object.x) &&
            isNumber(object.y) &&
            isNumber(object.width) &&
            isNumber(object.height) &&
            typeof object.src === "string";
        if (!ok)
            throw new Error("The board has a damaged picture.");
    }
    else if (object.type === "text") {
        const ok = isNumber(object.x) &&
            isNumber(object.y) &&
            isNumber(object.width) &&
            isNumber(object.size) &&
            object.size > 0 &&
            typeof object.color === "string" &&
            typeof object.text === "string";
        if (!ok)
            throw new Error("The board has a damaged text box.");
    }
    else if (object.type === "note") {
        const ok = isNumber(object.x) &&
            isNumber(object.y) &&
            isNumber(object.width) &&
            isNumber(object.height) &&
            typeof object.color === "string" &&
            Array.isArray(object.objects);
        if (!ok)
            throw new Error("The board has a damaged sticky note.");
        for (const child of object.objects) {
            if (!child || child.type === "note")
                throw new Error("The board has a damaged sticky note.");
            checkObject(child);
        }
    }
    else {
        throw new Error("This board has something on it that this version of the app cannot show.");
    }
}
/**
 * The board's title block, cut down to what the app can show. It is an extra,
 * so a damaged one is dropped instead of stopping the board from opening.
 */
function normalizeInfo(data) {
    const raw = data;
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.rows) || !CORNERS.includes(raw.corner)) {
        return undefined;
    }
    const rows = [];
    for (const row of raw.rows.slice(0, MAX_INFO_ROWS)) {
        if (!row || typeof row.label !== "string" || typeof row.value !== "string") {
            return undefined;
        }
        rows.push({ label: row.label.slice(0, MAX_INFO_TEXT), value: row.value.slice(0, MAX_INFO_TEXT) });
    }
    return { visible: raw.visible === true, corner: raw.corner, rows };
}
/**
 * Check that `data` is a board this version can open and bring it up to the
 * current version. Throws with a readable message when it is not.
 */
export function normalizeBoard(data) {
    const raw = data;
    if (!raw || raw.format !== BOARD_FORMAT)
        throw new Error("This file is not a Skyboard board.");
    if (!isNumber(raw.version) || raw.version < 1)
        throw new Error("This board has no version.");
    if (raw.version > BOARD_VERSION)
        throw new Error("This board was saved by a newer version of the app.");
    if (!Array.isArray(raw.layers) || raw.layers.length === 0)
        throw new Error("The board has no layers.");
    const layers = [];
    for (const layer of raw.layers) {
        if (!layer || typeof layer.id !== "string" || typeof layer.name !== "string" || !Array.isArray(layer.objects)) {
            throw new Error("The board has a damaged layer.");
        }
        for (const object of layer.objects)
            checkObject(object);
        layers.push({
            id: layer.id,
            name: layer.name,
            // Version 1 boards had no hide or lock. Later versions only added kinds of object.
            visible: layer.visible !== false,
            locked: layer.locked === true,
            objects: layer.objects,
        });
    }
    const board = { format: BOARD_FORMAT, version: BOARD_VERSION, layers };
    const info = normalizeInfo(raw.info);
    if (info) {
        board.info = info;
    }
    return board;
}
/** The picture paths a board uses. */
export function picturesUsed(board) {
    const used = new Set();
    for (const layer of board.layers) {
        for (const object of layer.objects) {
            if (object.type === "image")
                used.add(object.src);
            if (object.type !== "note")
                continue;
            for (const child of object.objects) {
                if (child.type === "image")
                    used.add(child.src);
            }
        }
    }
    return used;
}
/** Pack a board and its pictures into one bundle: a zip with board.json and the picture files. */
export async function packBoard(board, pictures) {
    const entries = [
        { name: BOARD_ENTRY, data: new TextEncoder().encode(JSON.stringify(board)), compress: true },
    ];
    for (const path of picturesUsed(board)) {
        const blob = pictures.get(path);
        if (blob)
            entries.push({ name: path, data: new Uint8Array(await blob.arrayBuffer()) });
    }
    return writeZip(entries);
}
/** Read a board file: a bundle, or the plain JSON file that the first version saved. */
export async function unpackBoard(bytes) {
    const pictures = new Map();
    let text;
    if (isZip(bytes)) {
        const files = await readZip(bytes);
        const entry = files.get(BOARD_ENTRY);
        if (!entry)
            throw new Error("This file is not a Skyboard board.");
        text = new TextDecoder().decode(entry);
        for (const [path, data] of files) {
            if (path === BOARD_ENTRY)
                continue;
            const extension = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
            pictures.set(path, new Blob([data], { type: PICTURE_TYPES[extension] ?? "application/octet-stream" }));
        }
    }
    else {
        text = new TextDecoder().decode(bytes);
    }
    let data;
    try {
        data = JSON.parse(text);
    }
    catch {
        throw new Error("This file is not a Skyboard board.");
    }
    return { board: normalizeBoard(data), pictures };
}
// ---- Autosave --------------------------------------------------------------
let dbPromise = null;
/** One connection, kept open, so each save is a single quick write. */
function openDb() {
    dbPromise ??= new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 2);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(DB_STORE))
                db.createObjectStore(DB_STORE);
            if (!db.objectStoreNames.contains(PICTURE_STORE))
                db.createObjectStore(PICTURE_STORE);
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => {
            dbPromise = null;
            reject(request.error);
        };
    });
    return dbPromise;
}
function done(request) {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}
function finished(tx) {
    return new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
    });
}
/** The board as it was last left, with its pictures. Pictures no longer on the board are cleared out. */
export async function loadAutosave() {
    try {
        const db = await openDb();
        const data = await done(db.transaction(DB_STORE, "readonly").objectStore(DB_STORE).get(AUTOSAVE_KEY));
        if (!data)
            return null;
        const autosave = data;
        const board = normalizeBoard(autosave.board);
        const used = picturesUsed(board);
        const pictures = new Map();
        const tx = db.transaction(PICTURE_STORE, "readwrite");
        const store = tx.objectStore(PICTURE_STORE);
        for (const key of await done(store.getAllKeys())) {
            if (typeof key === "string" && used.has(key))
                pictures.set(key, (await done(store.get(key))));
            else
                store.delete(key);
        }
        return { board, view: autosave.view, activeLayerId: autosave.activeLayerId, pictures };
    }
    catch {
        return null;
    }
}
export async function saveAutosave(autosave) {
    const db = await openDb();
    const tx = db.transaction(DB_STORE, "readwrite");
    tx.objectStore(DB_STORE).put(autosave, AUTOSAVE_KEY);
    await finished(tx);
}
/** Pictures are stored once, apart from the board, so saving a stroke does not rewrite them. */
export async function savePictures(pictures) {
    if (pictures.size === 0)
        return;
    const db = await openDb();
    const tx = db.transaction(PICTURE_STORE, "readwrite");
    for (const [path, blob] of pictures)
        tx.objectStore(PICTURE_STORE).put(blob, path);
    await finished(tx);
}
// ---- Board files -----------------------------------------------------------
const BUNDLE_KIND = { mimeType: "application/zip", extensions: [FILE_EXTENSION] };
const BOARD_FILTER = { description: "Skyboard board", kinds: [BUNDLE_KIND] };
// Version 1 boards were plain JSON files.
const OPEN_FILTER = {
    description: "Skyboard board",
    kinds: [BUNDLE_KIND, { mimeType: "application/json", extensions: [".json"] }],
};
export function forgetCurrentFile() {
    fileGateway().forget();
}
/** Save the board. Resolves with the file name, or null when the person cancelled. */
export async function saveBoardFile(board, pictures) {
    return fileGateway().save({
        data: await packBoard(board, pictures),
        suggestedName: "untitled" + FILE_EXTENSION,
        filter: BOARD_FILTER,
        target: "current",
    });
}
/** Ask for a board file and read it. Resolves with null when the person cancelled. */
export async function openBoardFile() {
    const gateway = fileGateway();
    const opened = await gateway.open(OPEN_FILTER);
    if (!opened) {
        return null;
    }
    const result = await unpackBoard(opened.data);
    // Save goes back to the same file only when it is already a bundle.
    if (opened.name.endsWith(FILE_EXTENSION)) {
        opened.makeCurrent();
    }
    else {
        gateway.forget();
    }
    return { ...result, name: opened.name };
}
/** Save any file the app has made, such as an exported drawing. Resolves with its name, or null when cancelled. */
export async function saveFile(content, suggestedName, description, extension) {
    return fileGateway().save({
        data: new Uint8Array(await content.arrayBuffer()),
        suggestedName,
        filter: { description, kinds: [{ mimeType: content.type, extensions: [extension] }] },
        target: "ask",
    });
}
//# sourceMappingURL=store.js.map