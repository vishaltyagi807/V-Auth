import AccountRow from "@/components/account-row"
import AddAccountDialog from "@/components/add-account-dialog"
import EditAccountDialog from "@/components/edit-account-dialog"
import { useAccounts } from "@/hooks/use-accounts"
import { useNow } from "@/hooks/use-now"
import { errorMessage } from "@/lib/errors"
import { authService } from "@/service/auth.service"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { User } from "firebase/auth"
import { useState } from "react"

export default function AccountsPage({ user }: { user: User }) {
    const queryClient = useQueryClient()
    const accounts = useAccounts(user.uid)
    const now = useNow()
    const [search, setSearch] = useState("")
    const [adding, setAdding] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)

    const signOut = useMutation({
        mutationFn: () => authService.signOut(),
        // Don't leave secrets in memory for whoever signs in next.
        onSuccess: () => queryClient.clear(),
    })

    const all = accounts.data ?? []
    const term = search.trim().toLowerCase()
    // Searches the names of details but not their values, which may be passwords.
    const visible = all.filter(({ issuer, label, metadata = [] }) =>
        [issuer, label, ...metadata.map(({ name }) => name)]
            .join(" ").toLowerCase().includes(term))
    const editing = all.find((account) => account.id === editingId)

    return (
        <>
            <header className="topbar">
                <h1 className="wordmark"><img src="/logo.svg" alt="" />V-Auth</h1>
                {all.length > 0 && (
                    <input className="search" type="search" placeholder="Search accounts" aria-label="Search accounts"
                        value={search} onChange={(event) => setSearch(event.target.value)} />
                )}
                <div className="topbar-actions">
                    <button className="button quiet" title={user.email ?? undefined} disabled={signOut.isPending}
                        onClick={() => signOut.mutate()}>Sign out</button>
                    <button className="button primary" onClick={() => setAdding(true)}>Add account</button>
                </div>
            </header>

            <main>
                {accounts.isPending && <p className="notice" role="status">Loading your accounts…</p>}
                {accounts.isError && (
                    <div className="notice" role="alert">
                        <p>{errorMessage(accounts.error)}</p>
                        <button className="button" onClick={() => accounts.refetch()}>Try again</button>
                    </div>
                )}
                {accounts.isSuccess && all.length === 0 && (
                    <div className="notice">
                        <h2>No accounts yet</h2>
                        <p>
                            Turn on two-step verification in a service you use, then add the QR code or setup key
                            it gives you. Your codes will appear here.
                        </p>
                    </div>
                )}
                {all.length > 0 && visible.length === 0 && (
                    <p className="notice">No accounts match “{search.trim()}”.</p>
                )}
                <ul className="accounts">
                    {visible.map((account, index) => (
                        <AccountRow key={account.id} account={account} now={now} position={index}
                            onEdit={() => setEditingId(account.id)} />
                    ))}
                </ul>
            </main>

            {adding && <AddAccountDialog uid={user.uid} onClose={() => setAdding(false)} />}
            {editing && (
                <EditAccountDialog key={editing.id} uid={user.uid} account={editing}
                    onClose={() => setEditingId(null)} />
            )}
        </>
    )
}
