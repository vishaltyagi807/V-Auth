import Seal from "@/components/seal"
import { copyText } from "@/lib/clipboard"
import { hash, ribbon, underprint } from "@/lib/guilloche"
import { generateCode, type Account } from "@/lib/otp"
import { useEffect, useMemo, useState, type CSSProperties } from "react"

const PAPERS = 6

interface AccountRowProps {
    account: Account
    now: number
    /** Place in the list, used to stagger the entrance. */
    position: number
    onEdit: () => void
}

export default function AccountRow({ account, now, position, onEdit }: AccountRowProps) {
    const periodMs = account.period * 1000
    const step = Math.floor(now / periodMs)
    const secondsLeft = Math.ceil(((step + 1) * periodMs - now) / 1000)
    const [copyResult, setCopyResult] = useState<"copied" | "failed" | null>(null)

    const code = useMemo(() => {
        try {
            return generateCode(account, step * account.period * 1000)
        } catch {
            return null
        }
    }, [account, step])

    // Fixed once per code: the animation is started part-way through, then runs by itself.
    const tide = useMemo(() => ({
        "--period": `${account.period}s`,
        "--elapsed": `${(step * account.period * 1000 - Date.now()) / 1000}s`,
        "--steps": account.period,
    }) as CSSProperties, [account.period, step])

    useEffect(() => {
        if (!copyResult) return
        const timer = window.setTimeout(() => setCopyResult(null), 1800)
        return () => window.clearTimeout(timer)
    }, [copyResult])

    const copy = async () => {
        if (!code) return
        try {
            await copyText(code)
            setCopyResult("copied")
        } catch {
            setCopyResult("failed")
        }
    }

    const art = useMemo(() => {
        const seed = hash(account.issuer)
        const waves = 9 + ((seed >>> 4) % 8)
        return {
            paper: seed % PAPERS,
            ribbon: ribbon(seed),
            underprint: underprint(seed),
            medallion: [
                { inner: 66, outer: 100, waves, strands: 6 },
                { inner: 52, outer: 72, waves: waves * 2, strands: 4 },
            ],
        }
    }, [account.issuer])

    const half = code ? Math.ceil(code.length / 2) : 0

    return (
        <li className="account" style={{ "--i": Math.min(position, 12) } as CSSProperties}
            data-copied={copyResult === "copied" || undefined} data-paper={art.paper} data-ending={secondsLeft <= 5 || undefined}>
            <svg className="underprint" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">
                <path d={art.underprint} />
            </svg>
            <div className="medallion" aria-hidden="true">
                <Seal className="medallion-ring" rings={art.medallion} />
                {[...account.issuer][0]?.toUpperCase()}
            </div>
            <button className="account-copy" onClick={copy} disabled={!code}
                aria-label={code ? `Copy code for ${account.issuer} ${account.label}` : undefined}>
                <span className="account-name">
                    <span className="issuer">{account.issuer}</span>
                    <span className="label">{account.label}</span>
                </span>
                {code ? (
                    <span className="code" data-long={code.length > 6 || undefined}>
                        <Digits key={`a${step}`} text={code.slice(0, half)} from={0} />
                        <Digits key={`b${step}`} text={code.slice(half)} from={half} />
                    </span>
                ) : (
                    <span className="error">Setup key is damaged</span>
                )}
            </button>
            <div className="ribbon" aria-hidden="true">
                <Ribbon path={art.ribbon} />
                <div className="tide" key={step} style={tide}><Ribbon path={art.ribbon} /></div>
            </div>
            <div className="account-foot">
                <span role="status">
                    {copyResult === "copied" && "Copied"}
                    {copyResult === "failed" && "Couldn't copy"}
                </span>
                {!copyResult && code && <span className="seconds">{secondsLeft}s left</span>}
                <button className="link" onClick={onEdit}
                    aria-label={`Details for ${account.issuer} ${account.label}`}>Details</button>
            </div>
        </li>
    )
}

/** Remounted for every new code, so its digits roll in one after another. */
function Digits({ text, from }: { text: string; from: number }) {
    return (
        <span>
            {[...text].map((digit, index) => (
                <span className="digit" key={index} style={{ "--i": from + index } as CSSProperties}>{digit}</span>
            ))}
        </span>
    )
}

function Ribbon({ path }: { path: string }) {
    return <svg viewBox="0 0 300 24" preserveAspectRatio="none"><path d={path} /></svg>
}
