import { Link, usePage } from "@inertiajs/react"
import { FileText, LogIn, Network, ShieldCheck, UserPlus } from "lucide-react"
import AppLogo from "@/components/app-logo"
import { NavFooter } from "@/components/nav-footer"
import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar"
import { dashboard, privacy, terms } from "@/routes"
import type { NavItem } from "@/types"

export const mainNavItems: NavItem[] = [
	{
		title: "Dashboard",
		href: "/dashboard",
		icon: Network,
	},
]

// Only shown to the admin (see the viewUserLogins gate)
const loginsNavItem: NavItem = {
	title: "Logins",
	href: "/admin/logins",
	icon: LogIn,
}

// Only shown to the admin (see the viewReferrals gate)
const referralsNavItem: NavItem = {
	title: "Referrals",
	href: "/admin/referrals",
	icon: UserPlus,
}

const footerNavItems: NavItem[] = [
	{
		title: "Terms of Service",
		href: terms(),
		icon: FileText,
	},
	{
		title: "Privacy Policy",
		href: privacy(),
		icon: ShieldCheck,
	},
]

export function AppSidebar() {
	const { auth } = usePage().props

	const navItems = [
		...mainNavItems,
		...(auth.can_view_user_logins ? [loginsNavItem] : []),
		...(auth.can_view_referrals ? [referralsNavItem] : []),
	]

	return (
		<Sidebar
			side="right"
			collapsible="icon"
			variant="inset">
			<SidebarHeader>
				<div className="flex items-center">
					<SidebarMenu className="min-w-0 flex-1">
						<SidebarMenuItem>
							<SidebarMenuButton
								size="lg"
								asChild>
								<Link
									href={dashboard()}
									prefetch>
									<AppLogo />
								</Link>
							</SidebarMenuButton>
						</SidebarMenuItem>
					</SidebarMenu>
				</div>
			</SidebarHeader>

			<SidebarContent>
				<NavMain items={navItems} />
			</SidebarContent>

			<SidebarFooter>
				<NavFooter
					items={footerNavItems}
					className="mt-auto p-0"
				/>
				<NavUser />
			</SidebarFooter>
		</Sidebar>
	)
}
