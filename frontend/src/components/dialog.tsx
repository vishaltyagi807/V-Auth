import { useEffect, useId, useRef, type ClipboardEvent, type ReactNode } from "react"

interface DialogProps {
    title: string
    onClose: () => void
    onPaste?: (event: ClipboardEvent) => void
    children: ReactNode
}

export default function Dialog({ title, onClose, onPaste, children }: DialogProps) {
    const ref = useRef<HTMLDialogElement>(null)
    const titleId = useId()

    useEffect(() => {
        const dialog = ref.current
        if (dialog && !dialog.open) dialog.showModal()
    }, [])

    return (
        <dialog ref={ref} aria-labelledby={titleId} onPaste={onPaste}
            // A nested file input also fires a bubbling "cancel"; only react to the dialog's own.
            onCancel={(event) => {
                if (event.target !== event.currentTarget) return
                event.preventDefault()
                onClose()
            }}>
            <h2 id={titleId}>{title}</h2>
            {children}
        </dialog>
    )
}
