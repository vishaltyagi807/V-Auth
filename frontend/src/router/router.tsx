import App from "@/App"
import AuthPage from "@/pages/auth.page"
import { createBrowserRouter } from "react-router"

const router = createBrowserRouter([
    {
        path: "/",
        Component: App,
    },
    {
        path: "/auth",
        Component: AuthPage
    }
])

export { router }