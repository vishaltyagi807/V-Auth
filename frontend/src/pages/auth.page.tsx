import AuthArt from "@/components/auth-art"
import { useAuthUser } from "@/hooks/use-auth-user"
import { errorMessage } from "@/lib/errors"
import { authService } from "@/service/auth.service"
import { useMutation } from "@tanstack/react-query"
import { useState, type FormEvent } from "react"
import { Navigate } from "react-router"

type Mode = "signIn" | "signUp" | "reset"

const COPY: Record<Mode, { title: string; action: string; pending: string }> = {
    signIn: { title: "Sign in to see your codes", action: "Sign in", pending: "Signing in…" },
    signUp: { title: "Create your account", action: "Create account", pending: "Creating account…" },
    reset: { title: "Reset your password", action: "Send reset link", pending: "Sending…" },
}

export default function AuthPage() {
    const user = useAuthUser()
    const [mode, setMode] = useState<Mode>("signIn")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    const submit = useMutation({
        mutationFn: async () => {
            if (mode === "signIn") await authService.loginWithEmailPassword(email, password)
            else if (mode === "signUp") await authService.signUpWithEmailPassword(email, password)
            else await authService.sendPasswordResetEmail(email)
        },
    })

    if (user === undefined) return null
    if (user) return <Navigate to="/" replace />

    const switchTo = (next: Mode) => {
        submit.reset()
        setPassword("")
        setMode(next)
    }
    const onSubmit = (event: FormEvent) => {
        event.preventDefault()
        submit.mutate()
    }
    const copy = COPY[mode]

    return (
        <main className="auth">
            <AuthArt />
            <div className="auth-panel">
                <p className="wordmark"><img src="/logo.svg" alt="" />V-Auth</p>
                <h1>{copy.title}</h1>
                <form onSubmit={onSubmit} className="form">
                    <label className="field">
                        Email
                        <input type="email" autoComplete="email" required autoFocus value={email}
                            onChange={(event) => setEmail(event.target.value)} />
                    </label>
                    {mode !== "reset" && (
                        <label className="field">
                            Password
                            <input type="password" required value={password}
                                minLength={mode === "signUp" ? 6 : undefined}
                                autoComplete={mode === "signUp" ? "new-password" : "current-password"}
                                onChange={(event) => setPassword(event.target.value)} />
                        </label>
                    )}
                    {submit.isError && <p className="error" role="alert">{errorMessage(submit.error)}</p>}
                    {mode === "reset" && submit.isSuccess && (
                        <p role="status">If {email} has an account, a reset link is on its way.</p>
                    )}
                    <button className="button primary" disabled={submit.isPending}>
                        {submit.isPending ? copy.pending : copy.action}
                    </button>
                </form>
                <div className="auth-links">
                    {mode === "signIn" ? (
                        <>
                            <button className="link" onClick={() => switchTo("signUp")}>Create an account</button>
                            <button className="link" onClick={() => switchTo("reset")}>Forgot password?</button>
                        </>
                    ) : (
                        <button className="link" onClick={() => switchTo("signIn")}>Back to sign in</button>
                    )}
                </div>
            </div>
        </main>
    )
}
