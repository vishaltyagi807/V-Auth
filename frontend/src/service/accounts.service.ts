import { db } from "@/client/firebase.client"
import { normalizeAccount, normalizeMetadata, type Account, type AccountInput, type MetadataField } from "@/lib/otp"
import { get, push, ref, remove, serverTimestamp, set, update } from "firebase/database"

/** The parts of an account that can change after setup. */
type AccountChanges = { issuer: string; label: string; metadata: MetadataField[] }

class AccountsService {

    async list(uid: string): Promise<Account[]> {
        const snapshot = await get(ref(db, `users/${uid}/accounts`))
        const accounts: Account[] = []
        snapshot.forEach((child) => {
            accounts.push({ ...child.val(), id: child.key })
        })
        return accounts.sort((a, b) => a.issuer.localeCompare(b.issuer) || a.label.localeCompare(b.label))
    }

    async add(uid: string, input: AccountInput): Promise<void> {
        const account = normalizeAccount(input)
        await set(push(ref(db, `users/${uid}/accounts`)), { ...account, createdAt: serverTimestamp() })
    }

    async update(uid: string, id: string, { issuer, label, metadata }: AccountChanges): Promise<void> {
        if (!issuer.trim()) throw new Error("Enter the name of the service.")
        await update(ref(db, `users/${uid}/accounts/${id}`), {
            issuer: issuer.trim(),
            label: label.trim(),
            metadata: normalizeMetadata(metadata),
        })
    }

    async remove(uid: string, id: string): Promise<void> {
        await remove(ref(db, `users/${uid}/accounts/${id}`))
    }

}


const accountsService = new AccountsService();

export { accountsService }
export type { AccountChanges }
