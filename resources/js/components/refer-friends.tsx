import { Share2 } from "lucide-react"
import Heading from "@/components/heading"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useClipboard } from "@/hooks/use-clipboard"
import toast from "@/lib/toast"

export default function ReferFriends({
	referralLink,
	referralsCount,
}: {
	referralLink: string
	referralsCount: number
}) {
	const [, copy] = useClipboard()

	async function handleShare() {
		if (navigator.share) {
			try {
				await navigator.share({
					title: "Black Tree",
					text: "Build your family tree with me on Black Tree!",
					url: referralLink,
				})
			} catch {
				// The user cancelled the share sheet, nothing to do.
			}

			return
		}

		if (await copy(referralLink)) {
			toast.success("Referral link copied")
		} else {
			toast.error("Couldn't copy the link")
		}
	}

	return (
		<div className="space-y-4">
			<Heading
				variant="small"
				title="Refer friends"
				description={
					referralsCount > 0
						? `You've referred ${referralsCount} ${referralsCount === 1 ? "friend" : "friends"} so far. Keep it up.`
						: "Share your link with friends who'd like to build their family tree."
				}
			/>
			<div className="flex flex-wrap items-center gap-2">
				{/* Referral Link Start */}
				<Input
					readOnly
					label="Your referral link"
					value={referralLink}
					className="min-w-0 flex-1"
				/>
				{/* Referral Link End */}
				<Button
					type="button"
					onClick={handleShare}
					className="w-full">
					<Share2 className="size-4" />
					Share
				</Button>
			</div>
		</div>
	)
}
