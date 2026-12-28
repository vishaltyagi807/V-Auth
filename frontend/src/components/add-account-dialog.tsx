import Dialog from "@/components/dialog"
import MetadataFields from "@/components/metadata-fields"
import QrScanner from "@/components/qr-scanner"
import { useAddAccount } from "@/hooks/use-accounts"
import { errorMessage } from "@/lib/errors"
import { ALGORITHMS, parseSetupLink, type AccountInput, type Algorithm } from "@/lib/otp"
import { readQrFile } from "@/lib/qr"
import { useRef, useState, type ClipboardEvent, type FormEvent } from "react"

const EMPTY: AccountInput = { issuer: "", label: "", secret: "", algorithm: "SHA1", digits: 6, period: 30 }

export default function AddAccountDialog({ uid, onClose }: { uid: string; onClose: () => void }) {
    const add = useAddAccount(uid)
    const fileRef = useRef<HTMLInputElement>(null)
    const [form, setForm] = useState(EMPTY)
    const [scanning, setScanning] = useState(false)
    const [filledFromQr, setFilledFromQr] = useState(false)
    const [readError, setReadError] = useState<string | null>(null)

    const change = (fields: Partial<AccountInput>) => setForm((current) => ({ ...current, ...fields }))

    const fillFrom = (link: string) => {
        setScanning(false)
        add.reset()
        try {
            change(parseSetupLink(link))
            setFilledFromQr(true)
            setReadError(null)
        } catch (error) {
            setFilledFromQr(false)
            setReadError(errorMessage(error))
        }
    }

    const readImage = async (file: Blob) => {
        try {
            fillFrom(await readQrFile(file))
        } catch (error) {
            setFilledFromQr(false)
            setReadError(errorMessage(error))
        }
    }

    const onPaste = (event: ClipboardEvent) => {
        const image = [...event.clipboardData.files].find((file) => file.type.startsWith("image/"))
        const text = event.clipboardData.getData("text").trim()
        if (image) {
            event.preventDefault()
            readImage(image)
        } else if (/^otpauth(-migration)?:\/\//i.test(text)) {
            event.preventDefault()
            fillFrom(text)
        }
    }

    const onSubmit = (event: FormEvent) => {
        event.preventDefault()
        add.mutate(form, { onSuccess: onClose })
    }

    return (
        <Dialog title="Add account" onClose={onClose} onPaste={onPaste}>
            <div className="qr-actions">
                <button type="button" className="button" onClick={() => {
                    setReadError(null)
                    setScanning(!scanning)
                }}>
                    {scanning ? "Stop camera" : "Scan QR code"}
                </button>
                <button type="button" className="button" onClick={() => fileRef.current?.click()}>
                    Choose QR image
                </button>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={(event) => {
                    const file = event.target.files?.[0]
                    // Cleared so choosing the same file again still fires a change.
                    event.target.value = ""
                    if (file) readImage(file)
                }} />
            </div>
            {scanning && <QrScanner onRead={fillFrom} />}
            {readError && <p className="error" role="alert">{readError}</p>}
            <p className="hint" role="status">
                {filledFromQr
                    ? "QR code read. Check the details, then add the account."
                    : "You can also paste a screenshot of the QR code, or type the details below."}
            </p>

            <form className="form" onSubmit={onSubmit}>
                <label className="field">
                    Service
                    <input required maxLength={100} placeholder="GitHub" value={form.issuer}
                        onChange={(event) => change({ issuer: event.target.value })} />
                </label>
                <label className="field">
                    Username or email (optional)
                    <input maxLength={200} value={form.label} autoCapitalize="none"
                        onChange={(event) => change({ label: event.target.value })} />
                </label>
                <label className="field">
                    Setup key
                    <input required value={form.secret} maxLength={600} autoComplete="off" autoCapitalize="none" spellCheck={false}
                        onChange={(event) => change({ secret: event.target.value })} />
                </label>
                <MetadataFields fields={form.metadata ?? []} onChange={(metadata) => change({ metadata })} />
                <details>
                    <summary>Advanced settings</summary>
                    <p className="hint">Only change these if the service tells you to.</p>
                    <div className="advanced">
                        <label className="field">
                            Digits
                            <select value={form.digits}
                                onChange={(event) => change({ digits: Number(event.target.value) })}>
                                {[6, 7, 8].map((digits) => <option key={digits}>{digits}</option>)}
                            </select>
                        </label>
                        <label className="field">
                            Seconds per code
                            <input type="number" min={5} max={300} required value={form.period || ""}
                                onChange={(event) => change({ period: Number(event.target.value) })} />
                        </label>
                        <label className="field">
                            Algorithm
                            <select value={form.algorithm}
                                onChange={(event) => change({ algorithm: event.target.value as Algorithm })}>
                                {ALGORITHMS.map((algorithm) => <option key={algorithm}>{algorithm}</option>)}
                            </select>
                        </label>
                    </div>
                </details>
                {add.isError && <p className="error" role="alert">{errorMessage(add.error)}</p>}
                <div className="dialog-actions">
                    <button type="button" className="button quiet" onClick={onClose}>Cancel</button>
                    <button className="button primary" disabled={add.isPending}>
                        {add.isPending ? "Adding…" : "Add account"}
                    </button>
                </div>
            </form>
        </Dialog>
    )
}
