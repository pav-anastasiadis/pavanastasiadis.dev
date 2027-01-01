// Files through the Rust shell (src-tauri/src/files.rs). Rust shows the
// dialogs and touches the disk. The page gets an id for each file the person
// picked, never a path, and can read or write only those.
// Raw bytes fill the whole message body, so the id rides in a header.
const FILE_ID_HEADER = "x-file-id";
/** The filter as the native dialog takes it: extensions without the dot. */
function nativeFilter(filter) {
    const extensions = filter.kinds.flatMap((kind) => kind.extensions).map((extension) => extension.replace(/^\./, ""));
    return { description: filter.description, extensions };
}
export function tauriGateway(invoke) {
    let currentFile = null;
    /** The file a save writes to: the current one, or one the person picks. */
    async function saveTarget(request) {
        if (request.target === "current" && currentFile) {
            return currentFile;
        }
        const picked = (await invoke("pick_save_path", {
            suggestedName: request.suggestedName,
            filter: nativeFilter(request.filter),
        }));
        if (picked && request.target === "current") {
            currentFile = picked;
        }
        return picked;
    }
    async function save(request) {
        const file = await saveTarget(request);
        if (!file) {
            return null;
        }
        await invoke("write_file", request.data, { headers: { [FILE_ID_HEADER]: String(file.id) } });
        return file.name;
    }
    async function open(filter) {
        const file = (await invoke("pick_open_file", { filter: nativeFilter(filter) }));
        if (!file) {
            return null;
        }
        const bytes = (await invoke("read_file", { id: file.id }));
        return {
            name: file.name,
            data: new Uint8Array(bytes),
            makeCurrent() {
                currentFile = file;
            },
        };
    }
    return {
        save,
        open,
        forget() {
            currentFile = null;
        },
    };
}
//# sourceMappingURL=files-tauri.js.map