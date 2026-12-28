import jsQR from "jsqr"

// Phone photos are far larger than needed; decoding slows down sharply with size.
const MAX_SIDE = 1200

/** Returns the text of the QR code in an image or video frame, or null if there is none. */
function readQr(source: CanvasImageSource, width: number, height: number): string | null {
    if (!width || !height) return null
    const scale = Math.min(1, MAX_SIDE / Math.max(width, height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(height * scale))

    const context = canvas.getContext("2d", { willReadFrequently: true })
    if (!context) return null
    // Transparent PNGs would otherwise decode as black on black.
    context.fillStyle = "#fff"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(source, 0, 0, canvas.width, canvas.height)
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
    return jsQR(data, canvas.width, canvas.height)?.data || null
}

async function readQrFile(file: Blob): Promise<string> {
    let bitmap: ImageBitmap
    try {
        bitmap = await createImageBitmap(file)
    } catch {
        throw new Error("That file couldn't be opened as an image.")
    }
    const text = readQr(bitmap, bitmap.width, bitmap.height)
    bitmap.close()
    if (!text) throw new Error("No QR code found in that image. Try a sharper or closer crop.")
    return text
}

export { readQr, readQrFile }
