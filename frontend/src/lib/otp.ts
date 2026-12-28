import { HOTP, Secret, TOTP, URI } from "otpauth"

const ALGORITHMS = ["SHA1", "SHA256", "SHA512"] as const
type Algorithm = (typeof ALGORITHMS)[number]

const MAX_METADATA = 20

/** A detail the user chose to keep with an account, such as a password. Treat the value as secret. */
interface MetadataField {
    name: string
    value: string
}

/** What the user provides when adding an account. */
interface AccountInput {
    issuer: string
    label: string
    secret: string
    algorithm: Algorithm
    digits: number
    period: number
    metadata?: MetadataField[]
}

/** An account as stored at users/{uid}/accounts/{id}. */
interface Account extends AccountInput {
    id: string
    createdAt: number
}

/** Drops blank rows, keeping values exactly as typed; throws a user-readable Error if one is half filled in. */
function normalizeMetadata(fields: MetadataField[]): MetadataField[] {
    const filled = fields
        .map(({ name, value }) => ({ name: name.trim(), value }))
        .filter(({ name, value }) => name || value.trim())
    for (const { name, value } of filled) {
        if (!name) throw new Error("Enter a name for each detail.")
        if (!value.trim()) throw new Error(`Enter a value for “${name}”, or remove it.`)
    }
    return filled
}

/** Trims the fields and checks them; throws an Error whose message can be shown to the user. */
function normalizeAccount(input: AccountInput): AccountInput {
    const issuer = input.issuer.trim()
    const secret = input.secret.replace(/[\s-]/g, "").replace(/=+$/, "").toUpperCase()

    if (!issuer) throw new Error("Enter the name of the service.")
    if (!/^[A-Z2-7]+$/.test(secret)) {
        throw new Error("That setup key isn't valid. Keys only use the letters A to Z and the numbers 2 to 7.")
    }
    if (secret.length < 8) throw new Error("That setup key is too short. Check that you copied all of it.")
    if (!ALGORITHMS.includes(input.algorithm)) throw new Error(`Codes using ${input.algorithm} aren't supported.`)
    if (!Number.isInteger(input.digits) || input.digits < 6 || input.digits > 8) {
        throw new Error("Code length must be 6, 7 or 8 digits.")
    }
    if (!Number.isInteger(input.period) || input.period < 5 || input.period > 300) {
        throw new Error("The refresh time must be between 5 and 300 seconds.")
    }

    return { ...input, issuer, label: input.label.trim(), secret, metadata: normalizeMetadata(input.metadata ?? []) }
}

/** Reads the otpauth:// link that setup QR codes contain. */
function parseSetupLink(text: string): AccountInput {
    if (text.startsWith("otpauth-migration://")) {
        throw new Error("Google Authenticator export codes aren't supported. Use the setup QR code from each service.")
    }

    let otp: TOTP | HOTP
    try {
        otp = URI.parse(text.trim())
    } catch {
        throw new Error("That QR code isn't for setting up one-time codes.")
    }
    if (!(otp instanceof TOTP)) throw new Error("Counter-based codes aren't supported, only time-based ones.")

    return {
        // Some services leave the issuer out and only give an account name.
        issuer: otp.issuer || otp.label,
        label: otp.issuer ? otp.label : "",
        secret: otp.secret.base32,
        algorithm: otp.algorithm as Algorithm,
        digits: otp.digits,
        period: otp.period,
    }
}

function generateCode(account: AccountInput, now: number): string {
    return TOTP.generate({
        secret: Secret.fromBase32(account.secret),
        algorithm: account.algorithm,
        digits: account.digits,
        period: account.period,
        timestamp: now,
    })
}

export { ALGORITHMS, MAX_METADATA, generateCode, normalizeAccount, normalizeMetadata, parseSetupLink }
export type { Account, AccountInput, Algorithm, MetadataField }
