import { Bell } from "lucide-react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { usePushNotifications } from "@/hooks/use-push-notifications"
import { usePwaInstall } from "@/hooks/use-pwa-install"
import toast from "@/lib/toast"

// "Not now" only silences the prompt for this visit, so it keeps asking each
// session until notifications are allowed.
const DISMISSED_KEY = "notifications-prompt-dismissed"

function wasDismissedThisSession(): boolean {
	return sessionStorage.getItem(DISMISSED_KEY) === "1"
}

/**
 * Asks a signed-in user to turn on notifications, but only once the app is
 * installed and running on its own (never in a browser tab). The install
 * prompt only shows while the app isn't installed, so the two never stack.
 * Settings > Notifications does the same on purpose, from anywhere.
 */
export default function NotificationsOnboardingModal() {
	const { isSupported, permission, subscribe } = usePushNotifications()
	const { isInstalled } = usePwaInstall()

	const [open, setOpen] = useState(false)
	const [processing, setProcessing] = useState(false)

	useEffect(() => {
		if (wasDismissedThisSession() || !isInstalled) {
			return
		}

		setOpen(isSupported && permission === "default")
	}, [isInstalled, isSupported, permission])

	async function handleEnable() {
		setProcessing(true)

		try {
			const enabled = await subscribe()

			if (enabled) {
				toast.success("Notifications enabled")
			} else if (Notification.permission === "denied") {
				toast.error("Notifications blocked", {
					description:
						"Allow notifications for this app in your phone's settings.",
				})
			}

			setOpen(false)
		} finally {
			setProcessing(false)
		}
	}

	function handleSkip() {
		sessionStorage.setItem(DISMISSED_KEY, "1")
		setOpen(false)
	}

	return (
		<Dialog
			open={open}
			onOpenChange={(next) => {
				if (!next) {
					handleSkip()
				}
			}}>
			<DialogContent className="sm:max-w-sm">
				<div className="flex flex-col items-center gap-4 pt-2 text-center">
					<div className="flex size-16 items-center justify-center rounded-full bg-primary/10">
						<Bell className="size-8 text-primary" />
					</div>
					<DialogHeader className="items-center gap-2">
						<DialogTitle>Turn on notifications</DialogTitle>
						<DialogDescription>
							Get an alert on this device when something happens in your family
							tree, even when the app isn&apos;t open.
						</DialogDescription>
					</DialogHeader>
				</div>
				<DialogFooter className="sm:justify-center">
					<Button
						type="button"
						variant="secondary"
						disabled={processing}
						onClick={handleSkip}>
						Not now
					</Button>
					<Button
						type="button"
						disabled={processing}
						onClick={() => void handleEnable()}>
						{processing && <Spinner className="size-4" />}
						Turn on notifications
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}
