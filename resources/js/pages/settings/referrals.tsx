import { Head, router } from "@inertiajs/react"
import type { ColumnDef } from "@tanstack/react-table"
import ReferFriends from "@/components/refer-friends"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DataTable } from "@/components/ui/data-table"
import { edit } from "@/routes/referrals"

// Page data types - Start
type MyReferral = {
	id: string
	referredName: string | null
	createdAt: string
}

type Props = {
	referralLink: string
	perPage: number
	referrals: MyReferral[]
	meta: { currentPage: number; lastPage: number; total: number }
}
// Page data types - End

const columns: ColumnDef<MyReferral>[] = [
	{
		accessorKey: "referredName",
		header: "Friend",
		cell: ({ row }) => row.original.referredName ?? "Deleted user",
	},
	{
		accessorKey: "createdAt",
		header: "Joined",
		cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
	},
]

export default function Referrals({ referralLink, perPage, referrals, meta }: Props) {
	function visit(query: { page?: number; perPage?: number }) {
		router.get(
			edit.url({
				query: {
					page: query.page ?? 1,
					per_page: query.perPage ?? perPage,
				},
			}),
			{},
			{ preserveState: true, preserveScroll: true, replace: true }
		)
	}

	return (
		<>
			<Head title="Referrals" />

			<h1 className="sr-only">Referrals</h1>

			<ReferFriends
				referralLink={referralLink}
				referralsCount={meta.total}
			/>

			<Card className="overflow-hidden">
				<CardHeader className="pb-4">
					<CardTitle>Your referrals</CardTitle>
				</CardHeader>
				<CardContent>
					<DataTable
						columns={columns}
						data={referrals}
						emptyMessage="No referrals yet, share your link to get started."
						pagination={{
							currentPage: meta.currentPage,
							lastPage: meta.lastPage,
							total: meta.total,
							pageSize: perPage,
							onPageChange: (page) => visit({ page }),
							onPageSizeChange: (size) => visit({ perPage: size }),
						}}
						getItemLabel={(referral) => referral.referredName ?? "Deleted user"}
					/>
				</CardContent>
			</Card>
		</>
	)
}

// Layout metadata - Start
Referrals.layout = {
	breadcrumbs: [
		{
			title: "Referrals",
			href: edit(),
		},
	],
}
// Layout metadata - End
