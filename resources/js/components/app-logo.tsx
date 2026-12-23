import AppLogoIcon from "@/components/app-logo-icon"
import { cn } from "@/lib/utils"

type AppLogoProps = {
	variant?: "lockup" | "full"
	className?: string
}

export default function AppLogo({
	variant = "lockup",
	className,
}: AppLogoProps) {
	if (variant === "full") {
		return (
			<>
				<img
					src="/logo-primary.svg"
					alt="Black Tree Logo"
					className={cn(className ?? "h-5 w-auto", "dark:hidden")}
				/>
				<img
					src="/logo-secondary.svg"
					alt="Black Tree Logo"
					className={cn(className ?? "h-5 w-auto", "hidden dark:block")}
				/>
			</>
		)
	}

	return (
		<>
			<div className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
				<AppLogoIcon className="size-5 fill-current text-secondary" />
			</div>
			<div className="ml-1 grid flex-1 text-left text-sm">
				<span className="mb-0.5 truncate leading-tight font-semibold">
					Black Tree
				</span>
			</div>
		</>
	)
}
