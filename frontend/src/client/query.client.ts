import { QueryClient } from "@tanstack/react-query"

// networkMode "always": webviews misreport being offline, which would leave requests
// paused with no feedback. Firebase reports real connection failures itself.
const queryClient = new QueryClient({
    defaultOptions: {
        queries: { networkMode: "always", retry: 1, staleTime: 30_000 },
        mutations: { networkMode: "always" },
    },
})

export { queryClient }
