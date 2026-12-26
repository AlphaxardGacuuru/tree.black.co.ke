import { Head, Link, usePage } from "@inertiajs/react"
import type { LucideIcon } from "lucide-react"
import {
	ArrowRight,
	CheckCircle2,
	Link2,
	Network,
	ShieldCheck,
	Sparkles,
	UserRound,
} from "lucide-react"
import { useState } from "react"
import AppLogo from "@/components/app-logo"
import FamilyGroup from "@/components/family-group"
import FamilyMemberCard from "@/components/family-member-card"
import LegalLinks from "@/components/legal/legal-links"
import { Button } from "@/components/ui/button"
import { PlaceholderPattern } from "@/components/ui/placeholder-pattern"
import { dashboard, login, register } from "@/routes"
import { ScrollToTopButton } from "@/components/scroll-to-top-button"

type WelcomeProps = {
	canRegister?: boolean
}

type FeatureItem = {
	title: string
	description: string
	icon: LucideIcon
}

const features: FeatureItem[] = [
	{
		title: "Visual Family Mapping",
		description:
			"See relatives by generation and branch with a clear, interactive family structure.",
		icon: Network,
	},
	{
		title: "Relationship Invitations",
		description:
			"Invite parents, siblings, cousins, and extended family with shareable relationship links.",
		icon: Link2,
	},
	{
		title: "Private by Design",
		description:
			"Secure authentication and controlled access keep your family graph protected.",
		icon: ShieldCheck,
	},
]

type GenerationItem = {
	title: string
	caption: string
	image: string
}

const generations: GenerationItem[] = [
	{
		title: "Great Grandparents",
		caption: "The roots that started it all.",
		image: "/images/generations/great-grandparents.jpg",
	},
	{
		title: "Grandparents",
		caption: "Keepers of stories and wisdom.",
		image: "/images/generations/grandparents.jpg",
	},
	{
		title: "Parents",
		caption: "Carrying the legacy forward.",
		image: "/images/generations/parents.jpg",
	},
	{
		title: "Children",
		caption: "The next branch of the tree.",
		image: "/images/generations/children.jpg",
	},
]

type SnapshotMember = {
	name: string
	relationship: string
}

type SnapshotGroup = {
	title: string
	members: SnapshotMember[]
}

// Sample rows laid out the same way as the dashboard tree
const snapshotRows: SnapshotGroup[][] = [
	[
		{
			title: "Parents",
			members: [
				{ name: "Joseph Kamau", relationship: "Father" },
				{ name: "Grace Wanjiru", relationship: "Mother" },
			],
		},
	],
	[
		{
			title: "Brothers",
			members: [{ name: "Brian Mwangi", relationship: "Brother" }],
		},
		{
			title: "You",
			members: [{ name: "Daniel Njoroge", relationship: "You" }],
		},
		{
			title: "Sisters",
			members: [{ name: "Faith Wambui", relationship: "Sister" }],
		},
	],
	[
		{
			title: "Sons",
			members: [{ name: "Ethan Kamau", relationship: "Son" }],
		},
		{
			title: "Daughters",
			members: [{ name: "Amani Njeri", relationship: "Daughter" }],
		},
	],
]

/**
 * A scaled-down copy of the dashboard's family tree panel, built from the
 * same components so the preview matches what members actually see.
 */
function TreeSnapshot() {
	return (
		<div
			aria-hidden
			inert
			className="w-fit [zoom:0.28] sm:[zoom:0.45]">
			<section className="relative flex flex-col rounded-xl border p-4">
				<PlaceholderPattern className="pointer-events-none absolute inset-0 size-full stroke-neutral-900/5 dark:stroke-neutral-100/5" />
				<PlaceholderPattern className="pointer-events-none absolute inset-0 size-full -scale-x-100 stroke-neutral-900/5 dark:stroke-neutral-100/5" />
				<div className="flex items-end justify-between gap-3">
					<h1 className="text-3xl font-light">Family Tree</h1>
					<div className="flex items-center gap-2">
						<Button>Invite Member</Button>
						<Button variant="secondary">Add Relationship</Button>
					</div>
				</div>
				<div className="my-6 flex flex-col items-center gap-8 pt-4">
					{snapshotRows.map((row, index) => (
						<div
							key={index}
							className="flex items-center justify-center gap-8">
							{row.map((group) => (
								<FamilyGroup
									key={group.title}
									title={group.title}>
									{group.members.map((member) => (
										<FamilyMemberCard
											key={member.name}
											name={member.name}
											relationship={member.relationship}
											isCurrentUser={member.relationship === "You"}
										/>
									))}
								</FamilyGroup>
							))}
						</div>
					))}
				</div>
			</section>
		</div>
	)
}

function GenerationCard({
	generation,
	index,
}: {
	generation: GenerationItem
	index: number
}) {
	const [failed, setFailed] = useState(false)

	return (
		<figure
			className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-border/70 bg-card/80 shadow-xs duration-700 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4"
			style={{ animationDelay: `${index * 150}ms` }}>
			{failed ? (
				<div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/15 via-chart-2/15 to-chart-4/15">
					<UserRound className="size-12 text-muted-foreground/60" />
				</div>
			) : (
				<img
					src={generation.image}
					alt={`African ${generation.title.toLowerCase()}`}
					loading="lazy"
					onError={() => setFailed(true)}
					className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
				/>
			)}
			<figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 pt-12 text-white">
				<p className="text-xs font-semibold tracking-[0.14em] text-white/70 uppercase">
					Generation {index + 1}
				</p>
				<p className="mt-1 text-lg font-semibold tracking-tight">
					{generation.title}
				</p>
				<p className="text-sm text-white/80">{generation.caption}</p>
			</figcaption>
		</figure>
	)
}

export default function Welcome({ canRegister = true }: WelcomeProps) {
	const { auth } = usePage().props as { auth?: { user?: unknown } }

	return (
		<>
			<Head title="Black Family Tree" />

			<div className="relative min-h-screen overflow-hidden bg-background text-foreground">
				<ScrollToTopButton />
				<div className="pointer-events-none absolute inset-0">
					<div className="absolute -top-28 left-[12%] size-72 rounded-full bg-primary/10 blur-3xl motion-safe:animate-pulse" />
					<div className="absolute top-[24%] -right-32 size-80 rounded-full bg-chart-2/20 blur-3xl motion-safe:animate-pulse" />
					<div className="absolute -bottom-32 left-[38%] size-80 rounded-full bg-chart-4/15 blur-3xl motion-safe:animate-pulse" />
				</div>

				<header className="relative mx-auto flex w-full max-w-7xl items-center justify-between px-6 pt-6 lg:px-10">
					<AppLogo
						variant="full"
						className="h-16 w-auto"
					/>

					<nav className="flex items-center gap-2 sm:gap-3">
						{auth?.user ? (
							<Link
								href={dashboard()}
								className="inline-flex items-center gap-2 rounded-md border border-border/80 bg-card/70 px-4 py-2 text-sm font-medium shadow-xs backdrop-blur transition-colors hover:bg-accent">
								Open Dashboard
								<ArrowRight className="size-4" />
							</Link>
						) : (
							<>
								<Link
									href={login()}
									className="inline-flex items-center rounded-md border border-border/80 bg-card/70 px-4 py-2 text-sm font-medium shadow-xs backdrop-blur transition-colors hover:bg-accent">
									Log in
								</Link>
								{canRegister && (
									<Link
										href={register()}
										className="inline-flex items-center rounded-md border border-border/80 bg-card/70 px-4 py-2 text-sm font-medium shadow-xs backdrop-blur transition-colors hover:bg-accent">
										Create account
									</Link>
								)}
							</>
						)}
					</nav>
				</header>

				<main className="relative mx-auto grid w-full max-w-7xl gap-10 px-6 pt-10 pb-14 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-10 lg:pt-16">
					<section className="space-y-6 duration-700 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6">
						<span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-[0.16em] text-primary uppercase">
							<Sparkles className="size-3.5" />
							Built For Family History
						</span>

						<h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
							Build and preserve your Family Tree with confidence.
						</h1>

						<p className="max-w-xl text-base text-muted-foreground sm:text-lg">
							Map immediate and extended relatives, link real relationships, and
							keep your family story connected in one place.
						</p>

						<div className="flex flex-wrap items-center gap-3 pt-2">
							<Link
								href={auth?.user ? dashboard() : login()}
								className="inline-flex items-center gap-2 rounded-md border border-primary bg-card/80 px-5 py-2.5 text-sm font-semibold text-primary shadow-sm backdrop-blur transition-transform hover:-translate-y-0.5 hover:bg-primary/10 dark:border-foreground dark:text-foreground">
								{auth?.user
									? "Open family dashboard"
									: "Start your family tree"}
								<ArrowRight className="size-4" />
							</Link>
							{!auth?.user && canRegister ? (
								<Link
									href={register()}
									className="inline-flex items-center rounded-md border border-border/80 bg-card/80 px-5 py-2.5 text-sm font-semibold shadow-xs backdrop-blur transition-colors hover:bg-accent">
									Create family account
								</Link>
							) : null}
						</div>

						<div className="grid grid-cols-2 gap-3 sm:max-w-md">
							<div className="rounded-xl border border-border/70 bg-card/80 p-4 shadow-xs backdrop-blur delay-150 duration-700 motion-safe:animate-in motion-safe:fade-in">
								<p className="text-2xl font-semibold">All Branches</p>
								<p className="text-sm text-muted-foreground">
									organized by relationship group
								</p>
							</div>
							<div className="rounded-xl border border-border/70 bg-card/80 p-4 shadow-xs backdrop-blur delay-300 duration-700 motion-safe:animate-in motion-safe:fade-in">
								<p className="text-2xl font-semibold">Invite-Ready</p>
								<p className="text-sm text-muted-foreground">
									link and connect relatives quickly
								</p>
							</div>
						</div>
					</section>

					<section className="relative delay-200 duration-900 motion-safe:animate-in motion-safe:slide-in-from-bottom-10 motion-safe:fade-in">
						<div className="rounded-2xl border border-border/80 bg-card/85 p-5 shadow-xl backdrop-blur sm:p-6">
							<div className="mb-5 flex items-center justify-between">
								<h2 className="text-sm font-semibold tracking-[0.14em] text-muted-foreground uppercase">
									Tree Snapshot
								</h2>
								<span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-300">
									<CheckCircle2 className="size-3.5" />
									Syncing family links
								</span>
							</div>

							<div className="flex justify-center overflow-hidden">
								<TreeSnapshot />
							</div>
						</div>

						<div className="pointer-events-none absolute -right-4 -bottom-4 rounded-xl border border-border/60 bg-card/70 px-3 py-2 text-xs text-muted-foreground shadow-md backdrop-blur delay-700 duration-700 motion-safe:animate-in motion-safe:fade-in">
							Relationship graph is up to date
						</div>
					</section>
				</main>

				<section className="relative mx-auto w-full max-w-7xl px-6 pb-14 lg:px-10">
					<div className="mb-6 max-w-2xl space-y-2">
						<h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
							Every generation, connected.
						</h2>
						<p className="text-muted-foreground">
							From great grandparents to the youngest children, keep each
							generation of your family in one living tree.
						</p>
					</div>
					<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
						{generations.map((generation, index) => (
							<GenerationCard
								key={generation.title}
								generation={generation}
								index={index}
							/>
						))}
					</div>
				</section>

				<section className="relative mx-auto w-full max-w-7xl px-6 pb-14 lg:px-10">
					<div className="grid gap-4 md:grid-cols-3">
						{features.map((feature, index) => {
							const Icon = feature.icon

							return (
								<article
									key={feature.title}
									className="rounded-2xl border border-border/70 bg-card/80 p-5 shadow-xs backdrop-blur duration-700 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4"
									style={{ animationDelay: `${index * 150}ms` }}>
									<div className="mb-3 inline-flex rounded-lg bg-primary/10 p-2.5 text-primary">
										<Icon className="size-5" />
									</div>
									<h3 className="text-lg font-semibold tracking-tight">
										{feature.title}
									</h3>
									<p className="mt-2 text-sm text-muted-foreground">
										{feature.description}
									</p>
								</article>
							)
						})}
					</div>
				</section>

				<footer className="relative mx-auto w-full max-w-7xl px-6 pb-10 lg:px-10">
					<LegalLinks />
				</footer>
			</div>
		</>
	)
}
