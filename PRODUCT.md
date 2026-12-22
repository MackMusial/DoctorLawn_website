# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Homeowners in Downriver Michigan whose lawn is thin, weedy, patchy or just not as green as they want. They land on the site from a referral, a social video, the van, or a local search, usually on a phone, and they're deciding whether this one-person business is trustworthy enough to call.

## Product Purpose

A single-page marketing site for DoctorLawn, a one-owner lawn fertilization and restoration business run by Jeff Musial. It succeeds when a homeowner trusts Jeff and **texts or calls 313-487-4949**. Since December 2026 the owner prefers texts: buttons use `sms:` links ("Text or Call Us", "Text Jeff", "Text for Info"), and the visible phone numbers stay `tel:` links. Texting or calling is the only conversion. There is no form, booking flow or pricing.

## Positioning

Owner-operated and personal. Jeff, the owner, assesses each lawn himself and builds a custom treatment plan. That's the contrast with the big chain lawn companies, and the testimonials say the same thing ("Completely different experience than the big companies"). "This is my business and my reputation on the line with every single job."

## Operating Context

- First contact is mostly on mobile, so the phone number has to be one tap away at all times.
- After the call, the next step is a free on-site assessment. Then a seasonal program, then follow-up after each visit (see "How It Works" in index.html).
- Visitors find the business through four social channels: YouTube @DoctorLawnfertilizing, TikTok @doctorlawnjeff, Instagram @doctorlawnjeff, and Facebook (profile id 61556642195997).

## Capabilities and Constraints

- Services listed on the site: lawn fertilization, weed control, lawn restoration, seasonal programs (4–8 application rounds, with grub control) and fall winterizer. Soil Health Programs was removed by the owner.
- Live URL: https://doctorlawn.com (apex, no www). It's served by Netlify, which auto-deploys GitHub `main`. Email: jeff@doctorlawn.com.
- Stack: plain HTML, CSS and vanilla JS, no build step, deployed by dragging the folder onto Netlify. No runtime dependencies; the motion is all native browser APIs.
- All content must be in the HTML and visible without JavaScript, for crawlers, AI agents and failed scripts.
- Service area copy is "Downriver Michigan" / "Downriver Areas". Availability copy is "Text anytime, we'll get back to you." There are no published business hours.

## Brand Commitments

- Name "DoctorLawn", styled with "Lawn" in the accent green. Near-black plus DoctorLawn green #78BE20.
- Assets: the doctor mascot (images/doctor-mascot.jpg), the "Green Grass Bare Feet" logo (images/green-grass-bare-feet-logo.svg, redrawn December 2026; the original is images/green-grass-bare-feet.png), Jeff's owner photo (images/jeff-owner.jpg) and the service van photo (images/van.jpg, used in the OG image).
- Section order and anchors stay fixed: #home, #services, #about, #gallery, #videos, #testimonials, #contact.
- All factual copy, the phone number, the email, the social links and the testimonials are preserved word for word.
- Voice: plain-spoken, neighborly and confident. It's the owner talking, not a corporation.

## Evidence on Hand

- Six customer testimonials, kept verbatim: Allen Fox, Dan Diaz, Ike Fountain, Michelle R., Tom B., Sarah & Mark W.
- Owner statement from Jeff Musial (in the About section).
- Real lawn photos: images/gallery-1.jpg through gallery-7.jpg, plus one CC0 stock photo per service (images/service-*.jpg, sources in images/CREDITS.md).
- Trust claims already on the site: Licensed Applicator; Licensed & Insured; Locally Owned & Operated; Customized Lawn Programs; Kids & Pets in Mind; We Check In After Every Visit.
- **Never claim the treatments are safe.** Michigan R 285.637.13 bars commercial pesticide applicators from "claims of absolute safety" and from unsubstantiated or comparative safety statements ("all natural ingredients", "among the least toxic"). "Safe for Kids & Pets" was removed for this in December 2026.
- **No "Satisfaction Guaranteed"** unless Jeff refunds the full price on request (FTC guide, 16 CFR 239.3).
- **No terms, privacy policy or cookie banner, on purpose:** the site has no forms, accounts, sales, cookies or analytics. Adding any of those, an embedded map or video, or a business texting service means adding a privacy policy at the same time.
- **Absent, so never fabricate:** years in business, customer counts, star ratings, certifications beyond the claims above, prices, business hours, labeled before/after pairs, and any video links (the Videos section is hidden until real videos exist).

## Product Principles

1. Every decision serves one action: a trusted text or call to Jeff.
2. Personal beats corporate. Show the real owner, the real van and real lawns, never stock-feeling generic polish.
3. Only true things. A blank is better than an invented fact.
4. The page is complete without JavaScript and fast on a phone over cellular.

## Accessibility & Inclusion

WCAG 2.2 AA: contrast, visible focus, a full keyboard path, and prefers-reduced-motion respected (nothing moves under reduce).
