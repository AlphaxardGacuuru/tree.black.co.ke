import { Head } from "@inertiajs/react"
import { useState } from "react"
import Heading from "@/components/heading"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { usePushNotifications } from "@/hooks/use-push-notifications"
import toast from "@/lib/toast"
import { edit as editNotifications } from "@/routes/notifications"

export default function Notifications() {
	const { isSupported, permission, isSubscribed, subscribe, unsubscribe } =
		usePushNotifications()
	const [processing, setProcessing] = useState(false)

	async function handleEnable() {
		setProcessing(true)

		try {
			if (await subscribe()) {
				toast.success("Notifications enabled")
			} else if (Notification.permission === "denied") {
				toast.error("Notifications blocked", {
					description:
						"Allow notifications for this site in your browser settings.",
				})
			}
		} finally {
			setProcessing(false)
		}
	}

	async function handleDisable() {
		setProcessing(true)

		try {
			await unsubscribe()
			toast.success("Notifications turned off")
		} catch {
			toast.error("Couldn't turn notifications off")
		} finally {
			setProcessing(false)
		}
	}

	function status(): string {
		if (!isSupported) {
			return "This browser doesn't support notifications. On an iPhone, add Black Tree to your home screen first."
		}

		if (permission === "denied") {
			return "Notifications are blocked. Allow them for this site in your browser settings."
		}

		return isSubscribed
			? "Notifications are on for this device."
			: "Notifications are off for this device."
	}

	return (
		<>
			<Head title="Notification settings" />

			<h1 className="sr-only">Notification settings</h1>

			<div className="space-y-6">
				<Heading
					variant="small"
					title="Notifications"
					description="Get an alert on this device when something happens in your family tree"
				/>

				<p className="text-sm text-muted-foreground">{status()}</p>

				{isSupported && permission !== "denied" && (
					<Button
						type="button"
						variant={isSubscribed ? "secondary" : "default"}
						disabled={processing}
						onClick={() =>
							void (isSubscribed ? handleDisable() : handleEnable())
						}>
						{processing && <Spinner className="size-4" />}
						{isSubscribed ? "Turn off notifications" : "Turn on notifications"}
					</Button>
				)}
			</div>
		</>
	)
}

Notifications.layout = {
	breadcrumbs: [
		{
			title: "Notification settings",
			href: editNotifications(),
		},
	],
}
