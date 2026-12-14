import LegalDocument from "@/components/legal/legal-document"
import type { LegalSection } from "@/components/legal/legal-document"
import { LEGAL } from "@/lib/legal"
import { terms } from "@/routes"

const sections: LegalSection[] = [
	{
		id: "who-we-are",
		title: "Who we are",
		body: (
			<p>
				{LEGAL.appName} is operated by {LEGAL.operator} in Kenya. We are the data
				controller for the personal data described in this policy, and we process
				it in line with the Data Protection Act, 2019 and its regulations. For
				anything about your data, email{" "}
				<a href={`mailto:${LEGAL.privacyEmail}`}>{LEGAL.privacyEmail}</a>.
			</p>
		),
	},
	{
		id: "data-we-collect",
		title: "Data we collect",
		body: (
			<>
				<p>
					<strong>Account data:</strong> your name, email address, password (stored
					only as a secure hash), gender, profile photo, two-factor authentication
					settings if you turn them on, and when you accepted our{" "}
					<a href={terms.url()}>Terms</a>. If you continue with Google, we receive
					your name, email address, profile photo and Google account ID.
				</p>
				<p>
					<strong>Family data:</strong> the relationships between you and other
					users (for example, that one user is another's mother or brother),
					whether you created them, accepted them through an invitation, or a
					relative in your tree linked you. Family relationships can reveal
					personal and sensitive information about you and your relatives, so we
					only use them to show your tree.
				</p>
				<p>
					<strong>Invitations:</strong> the invitation links you create, the
					relationship each describes, when it expires, and who used it and when.
					You share links yourself, using your device's share options, so we do
					not collect the phone numbers or contacts you send them to.
				</p>
				<p>
					<strong>Referrals:</strong> if you sign up through someone's referral
					link, we record that they referred you.
				</p>
				<p>
					<strong>Usage and device data:</strong> your log in history (the date,
					the method used, your IP address and your browser or device), when you
					were last active, and technical logs.
				</p>
			</>
		),
	},
	{
		id: "how-we-use",
		title: "How we use your data and our legal bases",
		body: (
			<ul>
				<li>
					<strong>To provide the Service</strong> (performance of our contract with
					you): creating your account, connecting you with relatives through
					invitations, working out how you are related to your relatives'
					relatives, and showing your family tree.
				</li>
				<li>
					<strong>To keep the Service safe</strong> (legitimate interests):
					securing accounts, reviewing log in activity, preventing abuse, and
					enforcing our Terms.
				</li>
				<li>
					<strong>To improve the Service</strong> (legitimate interests):
					understanding how features are used, fixing errors and monitoring
					performance.
				</li>
				<li>
					<strong>To meet legal obligations:</strong> responding to lawful
					requests from public authorities.
				</li>
				<li>
					<strong>With your consent:</strong> you choose to join, to accept an
					invitation and to add relationships. You can withdraw by removing a
					relationship or deleting your account.
				</li>
			</ul>
		),
	},
	{
		id: "visibility",
		title: "What other people can see",
		body: (
			<>
				<p>
					Your tree is not public. People without an account cannot see it. When
					you are connected to relatives, the following is shown to the users
					whose tree you appear in:
				</p>
				<ul>
					<li>your name, email address, gender and profile photo; and</li>
					<li>how you are related to them.</li>
				</ul>
				<p>
					You appear in the trees of the relatives you are directly connected
					with (parents, siblings, spouse and children) and also in the trees of
					extended relatives the Service links through them, such as aunts,
					uncles, cousins, nephews and nieces. Relatives in a tree can also link
					members of that tree to each other.
				</p>
				<p>
					Anyone who opens an invitation link you created sees your name and the
					relationship the link describes. If you sign up through a referral link,
					the person who referred you is told your name by email.
				</p>
			</>
		),
	},
	{
		id: "sharing",
		title: "Who we share data with",
		body: (
			<>
				<p>
					We do not sell your personal data or use it for advertising. We share it
					only with service providers who process it on our behalf, and only as
					needed:
				</p>
				<ul>
					<li>Google, for Google sign-in;</li>
					<li>our email delivery provider, to send account and referral emails;</li>
					<li>
						our hosting provider, which stores the Service's data and profile
						photos;
					</li>
					<li>Laravel Nightwatch, for error and performance monitoring; and</li>
					<li>Bunny Fonts, which serves the fonts used by the app.</li>
				</ul>
				<p>
					Our administrator can see account details, log in history and
					referrals in order to run and secure the Service. We may also disclose
					data when required by law, a court order or a lawful request from a
					public authority, or to protect the rights and safety of our users or
					the public.
				</p>
			</>
		),
	},
	{
		id: "transfers",
		title: "Transfers outside Kenya",
		body: (
			<p>
				Some of our providers store or process data outside Kenya, for example in
				the European Union or the United States. When we transfer data abroad we do
				so in line with Part VI of the Data Protection Act, 2019, relying on
				providers that offer appropriate safeguards for personal data.
			</p>
		),
	},
	{
		id: "retention",
		title: "How long we keep data",
		body: (
			<ul>
				<li>
					Account data, relationships and invitations: for as long as your account
					is open. When you delete your account we delete your profile, your
					relationships, your invitations, your referral records and your log in
					history.
				</li>
				<li>
					Log in history: 180 days, after which it is deleted automatically.
				</li>
				<li>Technical logs: 14 days.</li>
				<li>Unused invitation links expire after 7 days.</li>
				<li>Backups are overwritten on a rolling basis.</li>
			</ul>
		),
	},
	{
		id: "security",
		title: "How we protect your data",
		body: (
			<p>
				We use encryption in transit (HTTPS), hashed passwords, optional two-factor
				authentication, access controls and monitoring to protect your data. No
				system is perfectly secure. If a breach is likely to put you at risk, we
				will notify you and the Office of the Data Protection Commissioner as the
				law requires.
			</p>
		),
	},
	{
		id: "rights",
		title: "Your rights",
		body: (
			<>
				<p>Under the Data Protection Act, 2019 you have the right to:</p>
				<ul>
					<li>be informed of how your data is used;</li>
					<li>access the personal data we hold about you;</li>
					<li>have inaccurate or misleading data corrected;</li>
					<li>have your data deleted;</li>
					<li>object to or restrict processing of your data;</li>
					<li>receive your data in a portable format; and</li>
					<li>withdraw consent where we rely on it.</li>
				</ul>
				<p>
					You can update your details, remove relationships you are part of, and
					delete your account in the app. For anything else, including a
					relationship someone else recorded about you, email{" "}
					<a href={`mailto:${LEGAL.privacyEmail}`}>{LEGAL.privacyEmail}</a>. We
					will respond within the time the law requires. If you are not satisfied,
					you can complain to the Office of the Data Protection Commissioner at{" "}
					<a
						href="https://www.odpc.go.ke"
						target="_blank"
						rel="noreferrer">
						www.odpc.go.ke
					</a>
					.
				</p>
			</>
		),
	},
	{
		id: "cookies",
		title: "Cookies and local storage",
		body: (
			<>
				<p>We use only the cookies and browser storage needed to run the Service:</p>
				<ul>
					<li>
						session, "remember me" and security (XSRF) cookies that keep you
						logged in;
					</li>
					<li>your light or dark theme and sidebar preferences; and</li>
					<li>
						files the app saves on your device so it can be installed and load
						quickly.
					</li>
				</ul>
				<p>
					We do not use advertising, analytics or third-party tracking cookies. You
					can clear cookies and site data in your browser at any time, which will
					log you out.
				</p>
			</>
		),
	},
	{
		id: "children",
		title: "Children",
		body: (
			<>
				<p>
					The Service is meant for people aged 18 and over. As the Data Protection
					Act, 2019 requires, anyone younger may only use it with the consent of a
					parent or guardian, who is responsible for the child's account.
				</p>
				<p>
					Please do not invite a child, or add a child to a tree, unless you are
					their parent or guardian. If you believe a child's data is on the
					Service without that consent, contact us and we will delete it.
				</p>
			</>
		),
	},
	{
		id: "changes",
		title: "Changes to this policy",
		body: (
			<p>
				We may update this policy from time to time. We will post the new version
				here and update the date above. For material changes we will also notify
				you in the app or by email.
			</p>
		),
	},
]

export default function Privacy() {
	return (
		<LegalDocument
			title="Privacy Policy"
			intro={
				<p>
					This policy explains what personal data {LEGAL.appName} collects, why,
					who can see it, who we share it with and the rights you have over it.
				</p>
			}
			sections={sections}
		/>
	)
}
