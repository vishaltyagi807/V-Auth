import { auth } from "@/client/firebase.client"
import { onAuthStateChanged, type User } from "firebase/auth"
import { useSyncExternalStore } from "react"

// undefined until Firebase has restored the saved session.
let user: User | null | undefined

function subscribe(onChange: () => void) {
    return onAuthStateChanged(auth, (next) => {
        user = next
        onChange()
    })
}

/** The signed-in user, null when signed out, or undefined while that's still being worked out. */
function useAuthUser() {
    return useSyncExternalStore(subscribe, () => user)
}

export { useAuthUser }
