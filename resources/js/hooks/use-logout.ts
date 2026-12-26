import { router } from "@inertiajs/react"
import type { MouseEvent } from "react"
import { forgetPushSubscription } from "@/hooks/use-push-notifications"
import { useMobileNavigation } from "@/hooks/use-mobile-navigation"
import { logout } from "@/routes"

/**
 * The click handler for a "Log out" link. It takes over the link's own
 * visit so this device's push subscription is removed from the account
 * first, while the session still works. A failure there mustn't block the
 * logout.
 */
export function useLogout() {
	const cleanup = useMobileNavigation()

	return (event: MouseEvent) => {
		event.preventDefault()
		cleanup()

		forgetPushSubscription()
			.catch(() => undefined)
			.then(() => {
				router.flushAll()
				router.post(logout())
			})
	}
}
