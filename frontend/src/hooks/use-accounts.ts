import type { AccountInput } from "@/lib/otp"
import { accountsService, type AccountChanges } from "@/service/accounts.service"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

const accountsKey = (uid: string) => ["accounts", uid]

function useAccounts(uid: string) {
    return useQuery({ queryKey: accountsKey(uid), queryFn: () => accountsService.list(uid) })
}

function useAccountMutation<T>(uid: string, mutationFn: (variables: T) => Promise<void>) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn,
        // Returned so the mutation stays pending until the list shows the change.
        onSuccess: () => queryClient.invalidateQueries({ queryKey: accountsKey(uid) }),
    })
}

function useAddAccount(uid: string) {
    return useAccountMutation(uid, (input: AccountInput) => accountsService.add(uid, input))
}

function useUpdateAccount(uid: string) {
    return useAccountMutation(uid, ({ id, ...changes }: AccountChanges & { id: string }) =>
        accountsService.update(uid, id, changes))
}

function useRemoveAccount(uid: string) {
    return useAccountMutation(uid, (id: string) => accountsService.remove(uid, id))
}

export { useAccounts, useAddAccount, useRemoveAccount, useUpdateAccount }
