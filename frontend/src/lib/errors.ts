import { FirebaseError } from "firebase/app"

const MESSAGES: Record<string, string> = {
    "auth/invalid-credential": "That email and password don't match an account.",
    "auth/user-not-found": "That email and password don't match an account.",
    "auth/wrong-password": "That email and password don't match an account.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/email-already-in-use": "There's already an account with this email. Sign in instead.",
    "auth/weak-password": "Use a password with at least 6 characters.",
    "auth/too-many-requests": "Too many attempts. Wait a few minutes, then try again.",
    "auth/network-request-failed": "Can't reach the server. Check your connection and try again.",
    "auth/user-disabled": "This account has been disabled.",
    "auth/operation-not-allowed": "Email sign-in isn't turned on for this Firebase project.",
}

function errorMessage(error: unknown): string {
    if (error instanceof FirebaseError && MESSAGES[error.code]) return MESSAGES[error.code]
    if (error instanceof Error) {
        // Realtime Database rejects with plain Errors, in either of these spellings.
        if (/permission[_ ]denied/i.test(error.message)) {
            return "The database refused this request. Check that its security rules are deployed."
        }
        if (/client is offline/i.test(error.message)) return "You're offline. Reconnect and try again."
        // Messages we wrote ourselves are plain Errors with no code.
        if (!("code" in error)) return error.message
    }
    return "Something went wrong. Try again."
}

export { errorMessage }
