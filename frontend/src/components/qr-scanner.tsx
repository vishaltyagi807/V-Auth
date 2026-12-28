import { readQr } from "@/lib/qr"
import { useEffect, useRef, useState } from "react"

/** Shows the camera and reports the first QR code it sees. */
export default function QrScanner({ onRead }: { onRead: (text: string) => void }) {
    const videoRef = useRef<HTMLVideoElement>(null)
    const onReadRef = useRef(onRead)
    onReadRef.current = onRead
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false
        let stream: MediaStream | undefined
        let timer: number | undefined

        const stop = () => {
            cancelled = true
            window.clearTimeout(timer)
            stream?.getTracks().forEach((track) => track.stop())
        }

        const scan = () => {
            const video = videoRef.current
            if (cancelled || !video) return
            const text = readQr(video, video.videoWidth, video.videoHeight)
            if (text) {
                stop()
                onReadRef.current(text)
                return
            }
            timer = window.setTimeout(scan, 200)
        }

        const start = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
                // The scanner may have been closed while the permission prompt was up.
                if (cancelled) return stop()
                const video = videoRef.current!
                video.srcObject = stream
                await video.play()
                scan()
            } catch {
                if (cancelled) return
                stop()
                setError("The camera isn't available. Allow camera access, or use a QR image or setup key instead.")
            }
        }
        start()

        return stop
    }, [])

    if (error) return <p className="error" role="alert">{error}</p>
    return <video ref={videoRef} className="scanner" muted playsInline aria-label="Camera view" />
}
