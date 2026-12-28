import { Clipboard } from "@wailsio/runtime"

/** Uses the browser clipboard, or the desktop one where the webview blocks browser access. */
async function copyText(text: string): Promise<void> {
    try {
        await navigator.clipboard.writeText(text)
    } catch {
        await Clipboard.SetText(text)
    }
}

export { copyText }
