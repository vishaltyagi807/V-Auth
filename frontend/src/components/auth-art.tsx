import AccountRow from "@/components/account-row"
import Seal, { type Ring } from "@/components/seal"
import { useNow } from "@/hooks/use-now"
import type { Account } from "@/lib/otp"

const RINGS: Ring[] = [
    { inner: 80, outer: 100, waves: 36, strands: 5 },
    { inner: 56, outer: 84, waves: 18, strands: 8 },
    { inner: 34, outer: 60, waves: 12, strands: 8 },
    { inner: 12, outer: 37, waves: 7, strands: 8 },
]

const sample = (issuer: string, label: string, secret: string): Account => ({
    id: issuer, issuer, label, secret, algorithm: "SHA1", digits: 6, period: 30, createdAt: 0,
})

// Made-up accounts; the last is on top.
const SAMPLES = [
    sample("Studio", "Team drive", "KRUGS4ZANFZSAYJA"),
    sample("Bank", "Everyday account", "ONQW24DMMUQGC3TE"),
    sample("Email", "you@example.com", "MZXXEIDTNBXXOIDG"),
]

/** Working notes fanned out in front of a seal. Purely decorative. */
export default function AuthArt() {
    const now = useNow()

    return (
        <div className="auth-art" aria-hidden="true" {...{ inert: "" }}>
            <Seal className="seal" rings={RINGS} />
            <ul className="fan">
                {SAMPLES.map((account, index) => (
                    <AccountRow key={account.id} account={account} now={now} position={index} onEdit={() => {}} />
                ))}
            </ul>
        </div>
    )
}
