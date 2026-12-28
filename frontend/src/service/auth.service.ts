import { auth } from "@/client/firebase.client"
import { confirmPasswordReset, createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, UserCredential } from "firebase/auth"

class AuthService {

    async loginWithEmailPassword(email: string, password: string): Promise<UserCredential> {
        return await signInWithEmailAndPassword(auth, email, password)
    }

    async signUpWithEmailPassword(email: string, password: string): Promise<UserCredential> {
        return await createUserWithEmailAndPassword(auth, email, password)
    }

    async signOut(): Promise<void> {
        return await signOut(auth)
    }

    async sendPasswordResetEmail(email: string): Promise<void> {
        return await sendPasswordResetEmail(auth, email)
    }

    async confirmPasswordReset(oobCode: string, newPassword: string): Promise<void> {
        return await confirmPasswordReset(auth, oobCode, newPassword)
    }

}


const authService = new AuthService();

export { authService }
