import Dialog from "@/components/dialog"
import MetadataFields from "@/components/metadata-fields"
import { useRemoveAccount, useUpdateAccount } from "@/hooks/use-accounts"
import { errorMessage } from "@/lib/errors"
import type { Account } from "@/lib/otp"
import { useState, type FormEvent } from "react"

interface EditAccountDialogProps {
    uid: string
    account: Account
    onClose: () => void
}

export default function EditAccountDialog({ uid, account, onClose }: EditAccountDialogProps) {
    const update = useUpdateAccount(uid)
    const remove = useRemoveAccount(uid)
    const [issuer, setIssuer] = useState(account.issuer)
    const [label, setLabel] = useState(account.label)
    const [metadata, setMetadata] = useState(account.metadata ?? [])
    const [confirming, setConfirming] = useState(false)

    if (confirming) {
        return (
            <Dialog key="remove" title={`Remove ${account.issuer}?`} onClose={onClose}>
                <p>
                    You'll stop getting codes for it here, and this can't be undone. Turn off two-step verification
                    in {account.issuer} first, or you could be locked out.
                </p>
                {remove.isError && <p className="error" role="alert">{errorMessage(remove.error)}</p>}
                <div className="dialog-actions">
                    <button className="button quiet" autoFocus onClick={() => setConfirming(false)}>Keep it</button>
                    <button className="button danger" disabled={remove.isPending}
                        onClick={() => remove.mutate(account.id, { onSuccess: onClose })}>
                        {remove.isPending ? "Removing…" : "Remove account"}
                    </button>
                </div>
            </Dialog>
        )
    }

    const onSubmit = (event: FormEvent) => {
        event.preventDefault()
        update.mutate({ id: account.id, issuer, label, metadata }, { onSuccess: onClose })
    }

    return (
        <Dialog key="edit" title="Account details" onClose={onClose}>
            <form className="form" onSubmit={onSubmit}>
                <label className="field">
                    Service
                    <input required maxLength={100} value={issuer} onChange={(event) => setIssuer(event.target.value)} />
                </label>
                <label className="field">
                    Username or email (optional)
                    <input maxLength={200} value={label} autoCapitalize="none"
                        onChange={(event) => setLabel(event.target.value)} />
                </label>
                <MetadataFields fields={metadata} onChange={setMetadata} />
                {update.isError && <p className="error" role="alert">{errorMessage(update.error)}</p>}
                <div className="dialog-actions">
                    <button type="button" className="link danger-text" onClick={() => setConfirming(true)}>
                        Remove account
                    </button>
                    <button type="button" className="button quiet" onClick={onClose}>Cancel</button>
                    <button className="button primary" disabled={update.isPending}>
                        {update.isPending ? "Saving…" : "Save changes"}
                    </button>
                </div>
            </form>
        </Dialog>
    )
}
