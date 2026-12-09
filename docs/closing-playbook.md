# Killer Design closing playbook: from "I like it" to live

For one person selling door-to-door around 60638, working from a phone. Plans are the ones in the CRM Billing tab and on the Killer Design site: Starter $39/mo, Professional $79/mo and Premium $149/mo. Each starts one of three ways: 12 months with $0 setup, month to month with a one-time setup ($99 / $199 / $399), or the year paid up front with 2 months free ($390 / $790 / $1,490). The owner pays nothing until they approve their website. Third-party prices were checked in December 2026; the price in each tool's dashboard is the one that counts.

## 1. Close on the spot

The preview is already built, so the only thing left to sell is the decision. Keep the gap between "yes" and "paid" under five minutes and never leave with "I'll send you something".

**Lead with Professional on the 12-month plan ($79/mo, $0 setup).** It is the smallest decision an owner can make at the counter: nothing today but the first month, and after 12 payments the website is theirs. If they leave early they settle up at the yearly price (the yearly price minus what they have paid, nothing after the 10th payment) and the website stays ours. Offer **Starter ($39/mo)** as the single alternative when price is the worry. Two options, never four. Bring up Premium only when they ask for online booking or ordering, a promo video or photos, and month to month or yearly only when they ask about commitment or paying once.

### The six steps

1. **Confirm the yes.** "Do you want this to be your website?" Wait. Then name the plan: "$79 a month, no setup fee, nothing today but the first month."
2. **Send the payment link from the CRM.** Business > Billing tab > the plan > "Send the payment link", with the right deal selected. The link carries `client_reference_id=deal-<id>`, which is how the Stripe webhook records the payment and moves the deal to Won on its own. Text it (the dialog has a Text button) or hand them your phone with the checkout open.
3. **Agreement, same tap.** The payment link has "accept terms of service" turned on (setup below): the owner ticks one box on the Stripe checkout and the agreement is accepted with the payment. If they want a copy with their name on it, send the SignWell link instead (two minutes).
4. **They pay on their phone.** Card, Apple Pay or Google Pay. The payment shows in the Billing tab within a minute and the deal flips to Won. If not, have them check for the Stripe receipt email before you leave.
5. **Collect what you need while you are there (5 min):** domain situation (have one? where? who has the login?), the Gmail they actually read, hours/phone/address check, logo and 5-10 photos (take them now), and who controls their Google Business Profile.
6. **Set the dates.** "Live in two business days, and I check in with you in 30 days." Create both follow-ups in the CRM before you walk out. Send the welcome text that evening (section 3).

### Script (English)

"So, do you want this to be your website? Great. The plan most of my clients take is $79 a month with no setup fee. I'm texting you a secure Stripe link now. You tick the box to accept the one-page agreement, pay the first month, and I take it from there. You'll have your own address, like `yourbusiness.com`, within two days. What email do you check every day? And do you already own a domain name?"

### Script (Spanish)

"Entonces, ¿quiere que esta sea su página web? Perfecto. El plan que más toman mis clientes es $79 al mes, sin costo de instalación. Le estoy mandando un enlace seguro de Stripe ahora mismo. Marca la casilla para aceptar el acuerdo de una página, paga el primer mes y yo me encargo del resto. En dos días tendrá su propia dirección, como `sunegocio.com`. ¿Qué correo revisa todos los días? ¿Y ya tiene un nombre de dominio?"

### The three objections

- **"Let me think about it."** "Of course. The preview stays at this link for seven days. What would need to change for you to say yes today?" Fix the small thing on the spot if you can. Otherwise pick a day and hour ("Thursday at 10?") and log it as Follow up. Never leave with "I'll come by sometime".
- **"I need to ask my partner."** "Let's send it to them right now." Share the preview from the Websites tab to the partner's phone while you stand there, then "When do you two talk? I'll text you Wednesday morning." If the partner is in the back, ask to show them now.
- **"It's too expensive."** Find out which number hurts. Monthly: "Starter is $39 a month, still in English and Spanish on your own domain." The 12 months: "Then go month to month: a one-time $199 setup, and you can cancel any time with 30 days' notice." Say the trade-off plainly: on month to month the website stays ours, and they can switch to the 12-month plan whenever they want to own it. Then reframe: "$79 a month is under $3 a day, less than one customer a month." Do not discount below the plans; if it is still no, log Not interested with the reason.

Spanish: "Claro, la vista previa se queda en este enlace siete días. ¿Qué tendría que cambiar para decir sí hoy?" / "Mandémoselo a su socio ahora mismo." / "$79 al mes son menos de $3 al día, menos de un cliente al mes."

### Paperwork: one page, accepted on their phone

**Option A (recommended, free): Google Doc + Stripe checkout acceptance.** Write the agreement in a Google Doc, File > Share > Publish to web, and set that URL as the terms of service URL in Stripe (Settings > Business > Public details). Then on each payment link turn on "Require customers to accept your terms of service". Stripe adds a mandatory checkbox at checkout and records the acceptance with the payment. No extra app, no extra tap.

**Option B (when they want a signed copy): SignWell.** Free plan: 3 documents a month, one template, SignWell branding; Light plan about $10-12 a month, unlimited. Save the agreement as a template with plan and price as fields, text the signing link, they sign with a finger. DocuSeal is the alternative (free cloud tier with a small monthly cap, Pro $20 a month).

**The page must say:**

- Included: up to N pages, hosting, SSL, mobile layout, one forwarding email address, and the plan's changes every month: 1 on Starter and 2 on Professional (done within 5 business days), same-week changes on Premium. A change updates something already on the site (text, prices or a menu, hours, phone or address, up to 5 photos, a notice, up to 5 reviews). Included changes never cost extra; an extra one is $25, and new pages, sections, features or redesigns are quoted first.
- Price: setup fee (month to month only) today; monthly fee, or the yearly fee on a yearly plan, charged by card through Stripe. The setup fee is charged once and never again while the plan is active. The price is locked for the first 12 months; after that, changes need 60 days' notice.
- Failed payment: the card is retried; the site may be paused after 15 days and the plan ends after 45, as if they had cancelled that day. No late fee.
- Ownership: the client always owns the domain and everything they give you (text, logo, photos). The website itself becomes theirs once they finish 12 months on the 12-month or yearly plan. If they cancel before that, or on month to month, it stays ours and goes offline when the plan ends.
- Cancellation (as in the agreement on the site, /agreement): by text or email, never through a form. 12-month plan: they settle up at the yearly price, which is the yearly price minus the monthly payments already made (nothing after the 10th payment), and the site stays online until month 12. Month to month: 30 days' notice, nothing extra. Yearly: the paid year is not refunded and the site stays up until it ends. Payments already made are never refunded for an early cancellation. Moving up a plan is never a cancellation: no settle-up, and on month to month they pay only the difference between the two setup fees. Domain handed over (unlock + authorization code) within 5 business days of request; if registered less than 60 days ago, ICANN rules delay the transfer until day 60.
- Hosting on Cloudflare, best-effort uptime, no promise of Google rankings. Support by text or WhatsApp, reply within one business day.

Sources: https://docs.stripe.com/payment-links/customize, https://docs.stripe.com/payments/checkout/customization/policies, https://www.signwell.com/pricing, https://www.docuseal.com/pricing

## 2. Domain

### Pre-flight checklist (before touching DNS)

Run it on every existing domain, on a weekday morning so you can watch the result.

1. Ask: "Do you get email at this domain? Is anything else using it?" (old site, online ordering, booking tool).
2. `lookup.icann.org`: note the registrar, expiry date, and registration or last-transfer date (under 60 days blocks a transfer, not a nameserver change).
3. Get the login, or sit with the owner while they log in. Export or screenshot every DNS record (GoDaddy: DNS > Export zone file; Squarespace and Wix: screenshot the DNS page).
4. Write down the MX records, the SPF `TXT` (`v=spf1 ...`), any DKIM and DMARC records. Google Workspace, Microsoft 365 or GoDaddy email dies if these are not copied.
5. Check whether DNSSEC is on. If yes, it must be off (DS records removed) before nameservers change.
6. Check auto-renew is on and the card on file works. A domain that expires mid-switch is a bad week.

### Case A: no domain. Buy it through Cloudflare Registrar, in our account, in the client's name

**Recommendation:** register in the Killer Design Cloudflare account with the client's business as the registrant contact (business name, address, their email). Why ours: a Worker Custom Domain needs the zone in the same Cloudflare account as the Worker, so the domain has to live there anyway; the owner needs no account or password; Cloudflare sells at cost (a `.com` is about $10.46 a year, renewals at the same price) and auto-renews; WHOIS is redacted. Trust comes from the agreement, not the login: the page says the domain is theirs, and if they cancel you unlock it and hand over the authorization code, after the 60-day post-registration lock. Fold the domain into the monthly fee; do not bill it separately.

Steps (10 min): Cloudflare > Domain Registration > Register Domains > search > pick `.com` (fall back to `.net` or a longer `.com` such as `businessnamechicago.com` only if the owner agrees) > contact = the business > pay. The zone is created on Cloudflare nameservers automatically. Then Workers & Pages > the client's Worker > Settings > Domains & Routes > Add > Custom Domain: `example.com`, then `www.example.com`. Cloudflare creates the DNS records and certificates; the site answers on the real domain within minutes.

### Case B: domain at GoDaddy, Squarespace (ex Google Domains) or Wix. Connect without transferring

Workers Custom Domains need an active zone in Cloudflare. Leaving DNS at GoDaddy and adding a `CNAME` there is the "partial (CNAME) setup", which is Business or Enterprise plan only. So the free path is: registration stays where it is, only the nameservers move to Cloudflare. The owner keeps paying their registrar; nothing legal changes.

1. Cloudflare > Add a domain > Free plan. Cloudflare imports the existing records. Compare with your pre-flight export and add anything missing, especially MX, SPF, DKIM, DMARC and `autodiscover`/`mail` records.
2. Delete the imported `A`/`CNAME` for the root and `www` that point at the old host (Wix, Squarespace, GoDaddy builder). A Custom Domain cannot be created on a hostname that already has a `CNAME`.
3. At the registrar, turn DNSSEC off (remove DS records). Skip this and the domain stops resolving after the switch.
4. Replace the nameservers with the two Cloudflare shows, spelled exactly. GoDaddy: Domain > Nameservers > Change > "I'll use my own nameservers". Squarespace: Domains > the domain > Nameservers > custom. Wix: Domains > the domain > Advanced > Name servers.
5. Wait: usually minutes, up to 24 hours, until the zone shows Active.
6. Add the Custom Domain to the Worker for both `example.com` and `www.example.com`.
7. Send a test email to their business address and confirm it arrives. Only then tell the owner you are done. Re-enable DNSSEC from Cloudflare later if you want.

Snags: the 60-day lock blocks transfers, not nameserver changes, so Case B always works. The switch takes their old site offline, which is the point, but say so. If `www` and root are not both Custom Domains, one of them shows a Cloudflare error page.

### Case C: full transfer into Cloudflare Registrar

Worth it only after Case B has been stable a couple of weeks, when the owner wants one bill or their registrar charges $20+ a year. Not possible if the domain was registered or transferred in the last 60 days; if it expires within 15 days, renew at the old registrar first. Cost: Cloudflare charges the at-cost one-year renewal at transfer time (about $10.46 for a `.com`) and adds that year to the registration; no transfer fee on top.

1. Prerequisite: the domain is Active on Cloudflare with Cloudflare nameservers (Case B). Cloudflare does not accept the transfer otherwise.
2. At the old registrar: DNSSEC off, domain unlocked (some registrars have more than one lock), request the authorization/EPP code. Codes expire; request it when you are ready to paste it.
3. Cloudflare > Domain Registration > Transfer Domains > select the domain > paste the code > confirm payment. The code cannot be submitted before the payment step.
4. The old registrar has up to five days to release it. Most email the owner an "approve transfer" button; have them tap it to finish the same day.
5. Afterwards the domain is locked against transferring out for 60 days. Set the registrant contact to the business and turn auto-renew on.

Sources: https://developers.cloudflare.com/registrar/get-started/transfer-domain-to-cloudflare/, https://developers.cloudflare.com/registrar/faq/, https://developers.cloudflare.com/registrar/account-options/transfer-out-from-cloudflare/, https://developers.cloudflare.com/workers/configuration/routing/custom-domains/, https://developers.cloudflare.com/dns/zone-setups/partial-setup/, https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/, https://developers.cloudflare.com/learning-paths/get-started/add-domain-to-cf/disable-dnssec, https://www.cloudflare.com/products/registrar/

## 3. A professional hand-off, cheaply

### Welcome message, sent the day they pay

English:

"Hi [Name], this is [You] from Killer Design. Thank you, your payment went through and your website is on its way. What happens next: (1) today I set up your address, [domain]; (2) by [day] your site is live at https://[domain]; (3) I'll text you the link, your new email address [hola@domain], and a one-page summary with everything in it. Your plan is $[amount] a month, charged on the [day] by card, and Stripe emails you a receipt each month. Anything you want changed on the site, text me here."

Spanish:

"Hola [Nombre], soy [Tú] de Killer Design. Gracias, su pago se procesó y su página ya está en camino. Lo que sigue: (1) hoy configuro su dirección, [dominio]; (2) para el [día] su página estará en vivo en https://[dominio]; (3) le mando por texto el enlace, su nuevo correo [hola@dominio] y un resumen de una página con todo. Su plan es de $[monto] al mes, cobrado el día [día] con su tarjeta, y Stripe le manda el recibo cada mes. Cualquier cambio que quiera en la página, mándeme un texto aquí."

When the site is live, send a second text with the live link, the summary page, the portal link and their Google review link. If the plan includes a login (booking tool, admin), send it in a separate message, never next to a public link.

### Professional email through Cloudflare Email Routing (free, 5 min)

Only when the domain has no existing mail service (the MX records from the pre-flight). Email Routing replaces the MX records, so it would break Workspace or Microsoft 365 mail.

1. Cloudflare > the client's zone > Email > Email Routing > Get started.
2. Create a custom address, `hola@domain` or `info@domain`, destination = the owner's Gmail.
3. Cloudflare emails the owner a verification link; they tap "Verify email address" (while you are still in the shop, or by text that evening). The rule stays disabled until they do.
4. Cloudflare adds the MX and SPF records itself. Send a test email; it lands in their Gmail.
5. Optional, to reply from the new address: Gmail > Settings > Accounts and Import > Send mail as > Add another email address, SMTP `smtp.gmail.com`, port 587, their Gmail username and a Google App Password (needs 2-step verification). Most owners skip this; receiving at the pro address and replying from Gmail is fine.

### Google Business Profile

With the owner logged in (Google Maps app > their profile, or `business.google.com`): Edit profile > Contact > Website > paste `https://domain`. Then Read reviews > share icon ("Get more reviews") and copy the review link; the "Ask for reviews" button on the profile dashboard gives the same link. Put it on the site's "Leave us a review" button and on the welcome page. Ask to be added as Manager so you can update hours and photos later. Do not ask only happy customers for reviews; Google's policy forbids selective asking.

### The "Your website is live" page

A Google Doc template, duplicated per client, exported to PDF or published as a hidden page at `killerdesign.../live/<client>`. One page, their logo on top, yours at the bottom:

- Live address with a QR code, and the `www` version.
- Their new email address and where it arrives ("in your Gmail").
- What the plan includes and how to request a change (your number; hours and prices same day).
- Billing: amount, day of the month, "receipts come from Stripe with Killer Design on them", and the customer portal link to update the card. To cancel they text or email you, so the rules above apply.
- Their Google review link and a sentence to text customers.
- The 30-day check-in date.

### Stripe: branding, receipts, portal (once, 20 min)

- **Branding:** Settings > Branding: icon and logo, brand color (receipts, invoices, portal), accent color (email and page backgrounds). This styles checkout, payment links, receipts, invoices and the portal at once.
- **Public details:** Settings > Business > Public details: name "Killer Design", support phone and email, statement descriptor so the card statement reads KILLER DESIGN, and the terms of service URL that enables the checkbox from section 1.
- **Receipts:** Settings > Business > Customer emails > Successful payments on (and Refunds). Settings > Billing > Subscriptions and emails: renewal, failed-payment and card-expiring emails on, and Subscription management on so those emails carry a manage link.
- **Customer portal:** Settings > Billing > Customer portal > Activate link. Customers enter their email, Stripe sends a login link, and they can update the card and see invoices. Turn off "Cancel subscriptions" in the portal settings: cancelling goes by text or email, so the settle-up and ownership rules in the agreement apply. Put the link on the welcome page. It comes with Billing, which already runs your subscriptions.
- **Invoicing:** every subscription payment produces an invoice and receipt automatically, sent by Stripe and recorded in the CRM by the webhook. Avoid cash and Zelle; if someone insists, create a one-off invoice in Stripe so the CRM still sees it.

### 30-day check-in

The follow-up you created at the close. Text first, do not call.

English: "Hi [Name], it's been a month since [domain] went live. Any calls or customers mentioning the site? You have one free update this month: hours, photos, a new price, anything. And if you know another owner who needs a site, I give you a free month for each one who signs up."

Spanish: "Hola [Nombre], ya pasó un mes desde que [dominio] está en vivo. ¿Ha recibido llamadas o clientes que mencionan la página? Tiene un cambio gratis este mes: horarios, fotos, un precio nuevo, lo que necesite. Y si conoce a otro dueño que necesite página, le regalo un mes gratis por cada uno que se registre."

Then ask for a Google review of Killer Design and log the next check-in at 90 days.

Sources: https://developers.cloudflare.com/email-routing/get-started/enable-email-routing/, https://developers.cloudflare.com/email-routing/get-started/email-addresses, https://dev.to/pierre/gmail-with-cloudflare-email-routing-4413, https://support.google.com/business/answer/16816815, https://docs.stripe.com/get-started/account/branding, https://docs.stripe.com/customer-management/activate-no-code-customer-portal, https://docs.stripe.com/customer-management/configure-portal, https://docs.stripe.com/receipts

## 4. From yes to live (one screen)

| # | Step | Who | Time |
|---|------|-----|------|
| 1 | Confirm the yes; name the plan (Professional 12 months first, Starter as alternative) | You | 1 min |
| 2 | CRM > Billing > plan > Send the payment link (deal selected) | You | 1 min |
| 3 | Tick the agreement box, pay in Stripe checkout | Owner | 3 min |
| 4 | Billing tab shows the payment; deal is Won | CRM | 1 min |
| 5 | Collect: domain status, Gmail, hours, logo, photos, Google profile owner | You + owner | 5 min |
| 6 | Create follow-ups: go-live (2 days) and 30-day check-in | You | 1 min |
| 7 | Welcome text (EN/ES) | You | same evening |
| 8 | Domain. A: buy on Cloudflare Registrar, client as contact. B: pre-flight, copy DNS, DNSSEC off, nameservers to Cloudflare. C: later, if ever | You | A 10 min; B 20 min + wait |
| 9 | Worker > Custom Domain for root and www; check https on both | You | 10 min |
| 10 | Email Routing: hola@domain to their Gmail; owner taps verify | You + owner | 5 min |
| 11 | Google Business Profile: website set, review link copied, you added as manager | Owner, you guide | 5 min |
| 12 | "Your website is live" page: fill template, export, upload | You | 10 min |
| 13 | Live text: site link, email, portal link, review link, summary page | You | 2 min |
| 14 | CRM: Websites tab shows live site; next follow-up at 30 days | You | 2 min |
| 15 | Day 30: check-in text, one free update, ask for review and referrals | You | 10 min |

Set up once, before the first close: Stripe branding, public details with the terms URL, receipts and billing emails on, customer portal link activated, "accept terms" on for each payment link, the agreement as a Google Doc (plus a SignWell template), the welcome page template.
