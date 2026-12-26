import { usePage } from "@inertiajs/react"
import { CheckCircle2, Download } from "lucide-react"
import { useMemo, useState } from "react"
import type { ReactNode } from "react"
import AppLogo from "@/components/app-logo"
import InstallAppOnboardingModal from "@/components/install-app-onboarding-modal"
import LegalLinks from "@/components/legal/legal-links"
import ManualInstallSteps from "@/components/manual-install-steps"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { usePwaInstall } from "@/hooks/use-pwa-install"
import { isCrawler, isMobileDevice, isStandalone } from "@/lib/device"
import { getManualInstallGuide } from "@/lib/manual-install"

// Pages opened from outside the app that have to work in the browser: the
// Google sign-in return, links from emails (reset password, verify email),
// and the legal pages the install screen links to.
const OPEN_IN_BROWSER = [
	/^\/login\/google\//,
	/^\/reset-password\//,
	/^\/email\/verify/,
	/^\/terms$/,
	/^\/privacy$/,
]

/**
 * On phones and tablets signed-in users only get the app installed: in a
 * browser tab every page except OPEN_IN_BROWSER is replaced by the install
 * screen. Guests browse and sign in as usual, and desktop browsers are left
 * alone. Used as the outermost layout of every page.
 */
export function MobileInstallGate({ children }: { children: ReactNode }) {
	const { url, props } = usePage()
	const pathname = new URL(url, window.location.origin).pathname

	// None of these can change during a visit (installing opens a new
	// window rather than turning this tab into the app).
	const mustInstall = useMemo(
		() => isMobileDevice() && !isStandalone() && !isCrawler(),
		[]
	)

	if (!mustInstall) {
		return children
	}

	// Guests and exempt pages still get asked to install, without being
	// blocked.
	if (
		!props.auth.user ||
		OPEN_IN_BROWSER.some((path) => path.test(pathname))
	) {
		return (
			<>
				{children}
				<InstallAppOnboardingModal />
			</>
		)
	}

	return <InstallScreen />
}

function InstallScreen() {
	const { canInstall, install, isInstalled } = usePwaInstall()
	const [processing, setProcessing] = useState(false)
	const manualGuide = useMemo(
		() => getManualInstallGuide({ includeBrowserMenu: true }),
		[]
	)

	async function handleInstall() {
		setProcessing(true)

		try {
			await install()
		} finally {
			setProcessing(false)
		}
	}

	return (
		<div className="flex min-h-svh flex-col items-center justify-between gap-8 bg-background px-4 py-10 text-foreground">
			<AppLogo
				variant="full"
				className="h-14 w-auto"
			/>

			<div className="flex w-full max-w-sm flex-col items-center gap-6 text-center">
				<div className="flex size-16 items-center justify-center rounded-full bg-primary/10">
					{isInstalled ? (
						<CheckCircle2 className="size-8 text-primary" />
					) : (
						<Download className="size-8 text-primary" />
					)}
				</div>

				{isInstalled ? (
					<div className="space-y-2">
						<h1 className="text-2xl font-bold tracking-tight">
							Black Tree is installed
						</h1>
						<p className="text-sm text-muted-foreground">
							Open it from your home screen to carry on.
						</p>
					</div>
				) : (
					<>
						<div className="space-y-2">
							<h1 className="text-2xl font-bold tracking-tight">
								Install Black Tree to continue
							</h1>
							<p className="text-sm text-muted-foreground">
								On phones and tablets, Black Tree runs as an app from your home
								screen. It takes a few seconds and keeps your family tree one
								tap away.
							</p>
						</div>

						{canInstall ? (
							<Button
								type="button"
								size="lg"
								className="w-full"
								disabled={processing}
								onClick={() => void handleInstall()}>
								{processing && <Spinner className="size-4" />}
								Install app
							</Button>
						) : (
							manualGuide && (
								<ManualInstallSteps
									guide={manualGuide}
									className="w-full rounded-xl border bg-card p-4"
								/>
							)
						)}
					</>
				)}
			</div>

			<LegalLinks />
		</div>
	)
}
