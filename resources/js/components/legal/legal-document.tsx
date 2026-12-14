import { Head, Link } from "@inertiajs/react"
import { ArrowLeft } from "lucide-react"
import type { ReactNode } from "react"
import AppLogo from "@/components/app-logo"
import LegalLinks from "@/components/legal/legal-links"
import { LEGAL } from "@/lib/legal"
import { home } from "@/routes"

export type LegalSection = {
	id: string
	title: string
	body: ReactNode
}

type Props = {
	title: string
	intro: ReactNode
	sections: LegalSection[]
}

/**
 * A long-form legal page (terms, privacy) with a numbered table of
 * contents. It renders without the app layout so guests can read it.
 */
export default function LegalDocument({ title, intro, sections }: Props) {
	return (
		<>
			<Head title={title} />

			<div className="min-h-screen bg-background text-foreground">
				<div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 lg:py-10">
					<header className="mb-6 flex items-center justify-between gap-4">
						<Link
							href={home()}
							className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent">
							<ArrowLeft className="size-4" />
							Back
						</Link>
						<AppLogo
							variant="full"
							className="h-10 w-auto dark:invert"
						/>
					</header>

					<h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
					<p className="mt-1 text-sm text-muted-foreground">
						Last updated {LEGAL.lastUpdated}
					</p>

					<article className="mt-6 rounded-2xl border border-border/70 bg-card/80 p-6 shadow-xs sm:p-8">
						<div className="space-y-3 text-sm leading-7 [&_a]:underline [&_a]:underline-offset-4">
							{intro}
						</div>

						<nav
							aria-label="Contents"
							className="mt-6 rounded-xl border border-border/60 p-4">
							<p className="mb-2 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
								Contents
							</p>
							<ol className="grid list-decimal gap-1 pl-5 text-sm sm:grid-cols-2">
								{sections.map((section) => (
									<li key={section.id}>
										<a
											href={`#${section.id}`}
											className="hover:underline">
											{section.title}
										</a>
									</li>
								))}
							</ol>
						</nav>

						{sections.map((section, index) => (
							<section
								key={section.id}
								id={section.id}
								className="mt-8 scroll-mt-20">
								<h2 className="text-lg font-semibold tracking-tight">
									{index + 1}. {section.title}
								</h2>
								<div className="mt-2 space-y-3 text-sm leading-7 text-foreground/90 [&_a]:underline [&_a]:underline-offset-4 [&_li]:mt-1 [&_ul]:list-disc [&_ul]:pl-5">
									{section.body}
								</div>
							</section>
						))}
					</article>

					<footer className="py-8">
						<LegalLinks />
					</footer>
				</div>
			</div>
		</>
	)
}
