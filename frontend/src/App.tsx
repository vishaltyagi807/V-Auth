import { useAuthUser } from "@/hooks/use-auth-user"
import AccountsPage from "@/pages/accounts.page"
import { Navigate } from "react-router"

function App() {
  const user = useAuthUser()

  if (user === undefined) return null
  if (user === null) return <Navigate to="/auth" replace />
  return <AccountsPage key={user.uid} user={user} />
}

export default App
