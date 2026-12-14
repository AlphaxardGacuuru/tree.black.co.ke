import LegalDocument from "@/components/legal/legal-document"
import type { LegalSection } from "@/components/legal/legal-document"
import { LEGAL } from "@/lib/legal"
import { privacy } from "@/routes"

const sections: LegalSection[] = [
	{
		id: "about",
		title: "About these terms",
		body: (
			<>
				<p>
					These Terms of Service ("Terms") are a binding agreement between you and{" "}
					{LEGAL.operator} ("we", "us"), the operator of {LEGAL.appName} at{" "}
					<a href={LEGAL.website}>{LEGAL.website}</a> and its installable app (the
					"Service"). By creating an account, continuing with Google, accepting an
					invitation or otherwise using the Service, you accept these Terms and our{" "}
					<a href={privacy.url()}>Privacy Policy</a>. If you do not agree, do not
					use the Service.
				</p>
				<p>
					These Terms are governed by the laws of Kenya, including the Consumer
					Protection Act, 2012, the Data Protection Act, 2019 and the Computer
					Misuse and Cybercrimes Act, 2018. Nothing in these Terms takes away
					rights you have under those laws that cannot be waived.
				</p>
			</>
		),
	},
	{
		id: "service",
		title: "What the Service does",
		body: (
			<>
				<p>
					{LEGAL.appName} lets you build a family tree with relatives who also have
					an account. You invite a relative by sharing an invitation link that
					says how they are related to you (for example, your sister or your
					father). When they sign up through the link, the two of you are
					connected, and the Service works out how you are related to each
					other's relatives (for example, cousins, aunts and nephews).
				</p>
				<p>
					Only people with an account appear in a tree. The Service is free and
					does not sell anything.
				</p>
			</>
		),
	},
	{
		id: "eligibility",
		title: "Eligibility and your account",
		body: (
			<>
				<p>
					You must be at least 18 years old to use the Service, or have the consent
					and supervision of a parent or legal guardian who accepts these Terms on
					your behalf.
				</p>
				<ul>
					<li>
						Use your real name and give accurate information, and keep it up to
						date.
					</li>
					<li>
						Keep your password and devices secure. You are responsible for activity
						on your account. Tell us at once at{" "}
						<a href={`mailto:${LEGAL.supportEmail}`}>{LEGAL.supportEmail}</a> if
						you think it has been compromised.
					</li>
					<li>
						Have only one account, and do not create an account for, or pretend to
						be, another person.
					</li>
				</ul>
			</>
		),
	},
	{
		id: "invitations",
		title: "Inviting relatives",
		body: (
			<>
				<p>
					Invitation links are personal to you. Each link can be used once and
					expires after 7 days. When you share one:
				</p>
				<ul>
					<li>
						only send it to people you know and are actually related to in the way
						the link describes;
					</li>
					<li>
						do not post links publicly or send them in bulk, and do not use them
						to spam or mislead anyone;
					</li>
					<li>
						remember that anyone who opens the link will see your name and the
						relationship it describes; and
					</li>
					<li>
						do not invite a child, or set up an account for one, unless you are
						that child's parent or legal guardian and you consent on their behalf.
					</li>
				</ul>
				<p>
					The people you invite decide for themselves whether to join. Nobody is
					added to a tree without creating their own account.
				</p>
			</>
		),
	},
	{
		id: "accuracy",
		title: "Accuracy of relationships",
		body: (
			<>
				<p>
					You are responsible for the relationships you create or confirm. Only
					record relationships you believe to be true. Family relationships can be
					sensitive, so do not use the Service to claim, reveal or dispute
					parentage, marriage or other family ties in order to embarrass, pressure
					or harm anyone.
				</p>
				<p>
					Relationships that the Service works out automatically (such as cousins
					or nephews) depend on what you and your relatives have entered. They may
					be incomplete or wrong, and they are for your personal use only. They
					are not proof of identity, parentage, marriage or inheritance, and must
					not be relied on for legal, medical or succession purposes.
				</p>
			</>
		),
	},
	{
		id: "conduct",
		title: "Acceptable use",
		body: (
			<>
				<p>You must not use the Service to:</p>
				<ul>
					<li>
						harass, threaten, stalk, bully or intimidate anyone, including
						relatives;
					</li>
					<li>
						collect or share other users' names, email addresses, photos or family
						details outside the Service without their consent;
					</li>
					<li>
						upload profile photos that are unlawful, sexually explicit, hateful,
						or that show someone else without their consent;
					</li>
					<li>
						break the law, including the Data Protection Act, 2019 and the
						Computer Misuse and Cybercrimes Act, 2018; or
					</li>
					<li>
						try to break, overload, scrape or gain unauthorised access to the
						Service or other accounts.
					</li>
				</ul>
				<p>
					We may remove content and relationships, and restrict, suspend or close
					accounts that break these rules or the law.
				</p>
			</>
		),
	},
	{
		id: "leaving",
		title: "Removing relationships and deleting your account",
		body: (
			<>
				<p>
					You can remove a relationship that you are part of from your tree at any
					time. If someone has linked you to their tree in a way you did not
					agree to, remove the relationship or contact us at{" "}
					<a href={`mailto:${LEGAL.supportEmail}`}>{LEGAL.supportEmail}</a> and we
					will look into it.
				</p>
				<p>
					You can delete your account at any time in Settings. This removes your
					profile, your relationships and your invitations, so you will no longer
					appear in anyone's tree, as described in our{" "}
					<a href={privacy.url()}>Privacy Policy</a>.
				</p>
				<p>
					We may suspend or close your account if you break these Terms, if
					required by law, or to protect users or the Service. Where reasonable,
					we will tell you why and give you a chance to respond.
				</p>
			</>
		),
	},
	{
		id: "liability",
		title: "Disclaimers and liability",
		body: (
			<>
				<p>
					The Service is provided free of charge, "as is" and "as available". We
					work to keep it running and secure, but we do not promise it will be
					uninterrupted or error free, or that family information entered by
					users is accurate. What users enter is their responsibility, not ours.
				</p>
				<p>
					To the extent the law allows, we are not liable for indirect or
					consequential loss, or loss of data, and our total liability to you for
					any claim is limited to KES 1,000. Nothing in these Terms limits
					liability for fraud, for death or personal injury caused by negligence,
					or any liability that cannot be limited under Kenyan law.
				</p>
				<p>
					You agree to compensate us for claims brought by others arising from
					information you add to the Service or your breach of these Terms.
				</p>
			</>
		),
	},
	{
		id: "changes",
		title: "Changes to the Service and these Terms",
		body: (
			<p>
				We may update these Terms to reflect changes to the Service or the law. We
				will post the new version here, update the date above and, for material
				changes, notify you in the app or by email before they take effect. If you
				keep using the Service after that, you accept the updated Terms.
			</p>
		),
	},
	{
		id: "law",
		title: "Governing law and disputes",
		body: (
			<p>
				These Terms are governed by the laws of Kenya. If you have a complaint,
				contact us first and we will try to resolve it within 30 days. Any dispute
				we cannot resolve will be decided by the courts of Kenya.
			</p>
		),
	},
	{
		id: "contact",
		title: "Contact us",
		body: (
			<p>
				Questions about these Terms: email{" "}
				<a href={`mailto:${LEGAL.supportEmail}`}>{LEGAL.supportEmail}</a>.
			</p>
		),
	},
]

export default function Terms() {
	return (
		<LegalDocument
			title="Terms of Service"
			intro={
				<p>
					Please read these Terms carefully. They explain your rights and
					obligations when you build a family tree, invite relatives and connect
					with them on {LEGAL.appName}.
				</p>
			}
			sections={sections}
		/>
	)
}
