import { Form, Head, router } from "@inertiajs/react"
import type { ColumnDef } from "@tanstack/react-table"
import { Trophy, UserPlus, Users } from "lucide-react"
import AdminReferralController from "@/actions/App/Http/Controllers/Admin/AdminReferralController"
import AdminStatCard from "@/components/admin/AdminStatCard"
import Heading from "@/components/heading"
import InputError from "@/components/input-error"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DataTable } from "@/components/ui/data-table"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useInitials } from "@/hooks/use-initials"
import { index as referralsIndex } from "@/routes/admin/referrals"

// Page data types - Start
type AdminReferral = {
	id: string
	referrerName: string | null
	referredName: string | null
	createdAt: string
}

type LeaderboardEntry = {
	userId: string
	name: string
	avatar: string | null
	referralsCount: number
}

type Filters = { referrer: string; referred: string; perPage: number }

type Props = {
	filters: Filters
	summary: { totalReferrals: number; totalReferrers: number }
	leaderboard: LeaderboardEntry[]
	referrals: AdminReferral[]
	meta: { currentPage: number; lastPage: number; total: number }
}
// Page data types - End

function Leaderboard({ entries }: { entries: LeaderboardEntry[] }) {
	const getInitials = useInitials()

	if (entries.length === 0) {
		return (
			<p className="text-sm text-muted-foreground">
				No one has referred a friend yet.
			</p>
		)
	}

	return (
		<ol className="space-y-3">
			{entries.map((entry) => (
				<li
					key={entry.userId}
					className="flex items-center gap-3">
					<Avatar className="size-8 shrink-0">
						<AvatarImage
							src={entry.avatar ?? undefined}
							alt={entry.name}
						/>
						<AvatarFallback>{getInitials(entry.name)}</AvatarFallback>
					</Avatar>
					<span className="min-w-0 flex-1 truncate text-sm font-medium">
						{entry.name}
					</span>
					<span className="shrink-0 text-sm tabular-nums text-muted-foreground">
						{entry.referralsCount}{" "}
						{entry.referralsCount === 1 ? "referral" : "referrals"}
					</span>
				</li>
			))}
		</ol>
	)
}

/** Credit someone who signed up without a link, both picked by email. */
function AttachReferral() {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Credit a referral</CardTitle>
				<p className="text-sm text-muted-foreground">
					For someone who signed up without using a referral link. The referrer
					gets the same email as a signup through their link.
				</p>
			</CardHeader>
			<CardContent>
				<Form
					{...AdminReferralController.attach.form()}
					options={{ preserveScroll: true }}
					resetOnSuccess
					className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
					{({ processing, errors }) => (
						<>
							<div className="grid gap-2">
								{/* User Email Start */}
								<Input
									name="userEmail"
									type="email"
									label="New user's email"
									required
								/>
								{/* User Email End */}
								<InputError message={errors.userEmail} />
							</div>
							<div className="grid gap-2">
								{/* Referrer Email Start */}
								<Input
									name="referrerEmail"
									type="email"
									label="Referrer's email"
									required
								/>
								{/* Referrer Email End */}
								<InputError message={errors.referrerEmail} />
							</div>
							<Button
								type="submit"
								disabled={processing}>
								{processing && <Spinner />}
								Credit
							</Button>
						</>
					)}
				</Form>
			</CardContent>
		</Card>
	)
}

export default function AdminReferrals({
	filters,
	summary,
	leaderboard,
	referrals,
	meta,
}: Props) {
	/** Reloads the page with new filters, keeping the search boxes focused. */
	function visit(query: Partial<Filters> & { page?: number }) {
		const next = { ...filters, ...query }

		router.get(
			referralsIndex.url({
				query: {
					...(next.referrer ? { referrer: next.referrer } : {}),
					...(next.referred ? { referred: next.referred } : {}),
					page: query.page ?? 1,
					per_page: next.perPage,
				},
			}),
			{},
			{ preserveState: true, preserveScroll: true, replace: true }
		)
	}

	const startIndex = (meta.currentPage - 1) * filters.perPage

	const columns: ColumnDef<AdminReferral>[] = [
		{
			id: "number",
			header: "#",
			enableSorting: false,
			cell: ({ row }) => startIndex + row.index + 1,
			meta: { className: "w-12 text-muted-foreground" },
		},
		{
			accessorKey: "referrerName",
			header: "Referred by",
			cell: ({ row }) => row.original.referrerName ?? "Deleted user",
		},
		{
			accessorKey: "referredName",
			header: "New user",
			cell: ({ row }) => row.original.referredName ?? "Deleted user",
		},
		{
			accessorKey: "createdAt",
			header: "Signed up",
			cell: ({ row }) => new Date(row.original.createdAt).toLocaleString(),
		},
	]

	return (
		<>
			<Head title="Admin referrals" />

			<div className="space-y-6">
				<Heading
					variant="small"
					title="Referrals"
					description="Who joined through a friend's referral link, and who refers the most people"
				/>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					<AdminStatCard
						label="Referrals"
						value={summary.totalReferrals}
						icon={UserPlus}
						tone="success"
					/>
					<AdminStatCard
						label="People who referred someone"
						value={summary.totalReferrers}
						icon={Users}
					/>
					<AdminStatCard
						label="Most referrals by one person"
						value={leaderboard[0]?.referralsCount ?? 0}
						icon={Trophy}
					/>
				</div>

				<div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
					<Card className="overflow-hidden">
						<CardHeader className="gap-4 pb-4">
							<CardTitle>Referral history</CardTitle>
							<div className="grid gap-3 sm:grid-cols-2">
								{/* Referrer Search Start */}
								<Input
									label="Referrer name or email"
									defaultValue={filters.referrer}
									onChange={(event) => visit({ referrer: event.target.value })}
								/>
								{/* Referrer Search End */}
								{/* Referred Search Start */}
								<Input
									label="New user name or email"
									defaultValue={filters.referred}
									onChange={(event) => visit({ referred: event.target.value })}
								/>
								{/* Referred Search End */}
							</div>
						</CardHeader>
						<CardContent>
							<DataTable
								columns={columns}
								data={referrals}
								emptyMessage="No referrals yet"
								pagination={{
									currentPage: meta.currentPage,
									lastPage: meta.lastPage,
									total: meta.total,
									pageSize: filters.perPage,
									onPageChange: (page) => visit({ page }),
									onPageSizeChange: (perPage) => visit({ perPage }),
								}}
								getItemLabel={(referral) => referral.referredName ?? "Deleted user"}
							/>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Top referrers</CardTitle>
						</CardHeader>
						<CardContent>
							<Leaderboard entries={leaderboard} />
						</CardContent>
					</Card>
				</div>

				<AttachReferral />
			</div>
		</>
	)
}

// Layout metadata - Start
AdminReferrals.layout = {
	breadcrumbs: [
		{
			title: "Referrals",
			href: "/admin/referrals",
		},
	],
}
// Layout metadata - End
