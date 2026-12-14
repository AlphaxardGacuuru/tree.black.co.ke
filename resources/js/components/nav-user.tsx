import { Link, router, usePage } from "@inertiajs/react"
import { Home, LogOut, Settings } from "lucide-react"
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarSeparator,
	useSidebar,
} from "@/components/ui/sidebar"
import { UserInfo } from "@/components/user-info"
import { useMobileNavigation } from "@/hooks/use-mobile-navigation"
import { home, logout } from "@/routes"
import { edit } from "@/routes/profile"

const links = [
	{ title: "Welcome Page", href: home(), icon: Home },
	{ title: "Settings", href: edit(), icon: Settings },
]

/**
 * Lines a 16px icon row up with the 32px avatar in NavUser: the extra
 * left padding centres the icon under the avatar and the wider gap starts
 * the text where the user's name starts. Collapsed, the sidebar's own
 * icon-mode padding takes over.
 */
export const AVATAR_ALIGNED_ITEM = "pl-4 gap-4"

/**
 * The signed-in user and their account links, laid out in the sidebar
 * footer rather than behind a menu.
 */
export function NavUser() {
	const { auth } = usePage().props
	const { isMobile, setOpenMobile } = useSidebar()
	const cleanup = useMobileNavigation()

	if (!auth.user) {
		return null
	}

	function closeMobileSidebar(): void {
		if (isMobile) {
			setOpenMobile(false)
		}
	}

	function handleLogout(): void {
		cleanup()
		router.flushAll()
	}

	return (
		<SidebarMenu>
			<SidebarSeparator className="mx-0" />
			{links.map((link) => (
				<SidebarMenuItem key={link.title}>
					<SidebarMenuButton
						asChild
						tooltip={link.title}
						className={AVATAR_ALIGNED_ITEM}>
						<Link
							href={link.href}
							prefetch
							onClick={closeMobileSidebar}>
							<link.icon />
							<span>{link.title}</span>
						</Link>
					</SidebarMenuButton>
				</SidebarMenuItem>
			))}
			<SidebarMenuItem>
				<SidebarMenuButton
					asChild
					tooltip="Log out"
					className={AVATAR_ALIGNED_ITEM}>
					<Link
						href={logout()}
						as="button"
						onClick={handleLogout}
						data-test="logout-button">
						<LogOut />
						<span>Log out</span>
					</Link>
				</SidebarMenuButton>
			</SidebarMenuItem>
			<SidebarMenuItem>
				<SidebarMenuButton
					asChild
					size="lg"
					tooltip={auth.user.name}
					className="text-sidebar-accent-foreground hover:bg-transparent active:bg-transparent">
					<div>
						<UserInfo
							user={auth.user}
							showEmail={true}
						/>
					</div>
				</SidebarMenuButton>
			</SidebarMenuItem>
		</SidebarMenu>
	)
}
