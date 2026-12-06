# Credit Dispute Letter Maker

A free, private, step-by-step tool that writes credit dispute letters and cites the right federal law.

Pick the letter you need, enter your details and your explanation, and get a professional letter you can print, copy or download. It also includes the credit bureau mailing addresses, a checklist for sending the letter, the response timelines, and where to escalate.

**Live:** https://safeguardstudio.github.io/credit-dispute-letters/

It is a static page: plain HTML, CSS and JavaScript. There is no build step, no backend and no dependencies.

> Built with [Grok](https://grok.com) (via Grok Bot), by Chris Deeds ([SafeguardStudio](https://github.com/SafeguardStudio)). A sibling to [OptOut Helper](https://safeguardstudio.github.io/optout-helper/) and [Scam Checker](https://safeguardstudio.github.io/scam-checker/).

> **Educational tool, not legal advice.** This is not a law firm or a credit repair organization, and nothing here guarantees a result. Only dispute information you honestly believe is wrong.

## Why I built it

Errors on credit reports are common, and the law gives you the right to fix them for free, in writing. But most people don't know which law applies, who to write to, what the deadline is, or what to say. Sites that do offer letter templates often hide them behind a paid "credit repair" service. I wanted one free page that gives you the right letter, cites the actual statute, and tells you what happens next.

## Privacy promise

- **No backend.** Nothing you type is sent to a server. There isn't one.
- **No tracking.** No analytics, cookies, ads, web fonts or third-party scripts.
- **Enforced by the page itself.** `index.html` ships a Content Security Policy (`default-src 'none'`, `connect-src 'none'`, `form-action 'none'`) so the page can't make network requests even by mistake.
- **Local only.** Your draft is saved in your browser's `localStorage` so a refresh doesn't wipe it. **Date of birth and SSN digits are never saved**, not even in a draft. "Clear saved data" deletes everything.
- **Links leave the page.** When you click a source or bureau link you are on that site.
- **Example data is made up.** The sample letter uses "Jane Q. Example" and fake addresses. No real person's data is in this repo.

## Letter types

| Letter | Legal basis | Notes |
| --- | --- | --- |
| Bureau dispute | FCRA § 611, 15 U.S.C. § 1681i | Reasons: inaccurate or incomplete, not mine, wrong balance or status, duplicate account, late payment reported in error, outdated item (7-year limit, FCRA § 605, 15 U.S.C. § 1681c) |
| Direct dispute to the furnisher | FCRA § 623, 15 U.S.C. § 1681s-2(a)(8); Regulation V, 12 C.F.R. § 1022.43 | Same reasons as the bureau dispute |
| Debt validation request | FDCPA § 809, 15 U.S.C. § 1692g | Notes the 30-day window, shows a live countdown from the date you got the notice, and adjusts the wording if the window has passed |
| Goodwill deletion request | None (a polite request) | Written to be honest: it doesn't claim an accurate item is wrong |
| Pay-for-delete offer | None (not required by law) | States plainly that the collector can refuse and that bureaus discourage it; payment only after a signed agreement |
| Identity theft block | FCRA § 605B, 15 U.S.C. § 1681c-2 | Lists the four things the statute requires, including an FTC Identity Theft Report from IdentityTheft.gov |

## What's in the letter and the page

- The letter, with your details filled in, and highlighted blanks for anything still missing. Copy, download as `.txt`, or print (the print stylesheet prints just the letter).
- A list of enclosures that matches the letter type and reason.
- Tips: send by certified mail with return receipt, send copies and never originals, keep a paper trail, the 30-day (or 45-day) investigation timeline, follow up with a [CFPB complaint](https://www.consumerfinance.gov/complaint/), and get your free reports at [AnnualCreditReport.com](https://www.annualcreditreport.com/).
- A table of bureau mailing addresses with a link to each source.

## Verified on December 5, 2026

Every citation was read against the official text (Cornell's Legal Information Institute mirrors the U.S. Code and the eCFR). Every address was read from an official page.

### Law

| Cited for | Citation |
| --- | --- |
| Reinvestigation within 30 days; 45-day extension; notice to the furnisher in 5 business days; delete or modify; results in 5 business days with a description of the procedure on request; statement of dispute | 15 U.S.C. § 1681i(a)(1)(A), (a)(1)(B), (a)(2), (a)(5)(A), (a)(6), (a)(6)(B)(iii), (a)(7), (b) |
| Most negative items drop off after 7 years; bankruptcies after 10; the 7 years for collection and charged-off accounts start 180 days after the delinquency began | 15 U.S.C. § 1681c(a)(1), (a)(4), (a)(5), (c)(1) |
| Identity theft block within 4 business days; the four required items; the bureau notifies the furnisher | 15 U.S.C. § 1681c-2(a), (b) |
| What counts as an identity theft report | 15 U.S.C. § 1681a(q)(4) |
| Furnisher duties and direct disputes | 15 U.S.C. § 1681s-2(a)(1)(A), (a)(8)(D)-(E); Regulation V, 12 C.F.R. § 1022.43(a)-(e) |
| Debt validation, 30-day window, collection must pause | 15 U.S.C. § 1692g(a)(4), (a)(5), (b), (c); Regulation F, 12 C.F.R. § 1006.34 |
| Reporting a disputed debt without noting it is disputed | 15 U.S.C. § 1692e(8) |
| Free security freeze | 15 U.S.C. § 1681c-1(i) |
| Right to sue for violations | 15 U.S.C. §§ 1681n, 1681o |

Official guidance used: the CFPB's pages on [disputing credit report errors](https://www.consumerfinance.gov/ask-cfpb/how-do-i-dispute-an-error-on-my-credit-report-en-314/) and [removing accurate negative information](https://www.consumerfinance.gov/ask-cfpb/is-it-possible-to-remove-accurate-negative-information-from-my-credit-report-en-1249/); the FTC's [IdentityTheft.gov recovery steps](https://www.identitytheft.gov/Steps/) and [rights](https://www.identitytheft.gov/Know-Your-Rights); and [AnnualCreditReport.com](https://www.annualcreditreport.com/) (free weekly reports from each bureau).

### Mailing addresses

| Bureau | Disputes by mail | Source | Identity theft blocks | Source |
| --- | --- | --- | --- | --- |
| Equifax | Equifax Information Services LLC, P.O. Box 740256, Atlanta, GA 30374-0256 | [Equifax](https://www.equifax.com/personal/help/article-list/-/h/a/how-do-i-correct-or-dispute-inaccuracies-on-my-credit-reports-by-mail-1/) | Equifax, P.O. Box 105069, Atlanta, GA 30348-5069 | [IdentityTheft.gov](https://www.identitytheft.gov/Steps/) |
| Experian | Experian, P.O. Box 4500, Allen, TX 75013 | [Experian](https://www.experian.com/blogs/ask-experian/credit-education/faqs/instructions-for-disputing-by-mail/) | Experian, P.O. Box 9554, Allen, TX 75013 | [IdentityTheft.gov](https://www.identitytheft.gov/Steps/) |
| TransUnion | TransUnion Consumer Solutions, P.O. Box 2000, Chester, PA 19016-2000 | [TransUnion](https://www.transunion.com/credit-disputes/dispute-your-credit/mail-or-phone) | TransUnion Fraud Victim Assistance Department, P.O. Box 2000, Chester, PA 19016 | [IdentityTheft.gov](https://www.identitytheft.gov/Steps/) |

Equifax's own page also lists Experian and TransUnion at the same dispute addresses. Bureaus change addresses from time to time, so the app tells people to check the bureau's site before mailing. Addresses for furnishers and collectors are never guessed: you type them in from your credit report or the collector's notice.

## Limits (read these)

- One account per letter. For more items, make more letters.
- The letters are starting points. They cite the law correctly, but they are not tailored legal advice, and a bureau or company can still reject a dispute.
- Federal law only. State laws (for example, state debt-collection rules, statutes of limitations, or state credit-reporting laws) can add rights. Check yours.
- The bureau dispute and direct dispute letters let you pick "outdated item." The 7-year rule has exceptions (for example, FCRA § 605(b)) and a specific start date for collections. Check your dates.
- Paying or acknowledging a very old debt can, in some states, restart the time limit for a lawsuit. The pay-for-delete step warns about this.

## How to run it

It's static files, so any of these work:

```sh
# open it directly
xdg-open index.html     # or just double-click index.html

# or serve it locally
python3 -m http.server 8000
# then visit http://localhost:8000
```

To see the sample letter, open `index.html#example` (or `#example=furnisher`, `#example=validation`, `#example=goodwill`, `#example=p4d`, `#example=idtheft`).

### Files

| File | What it does |
| --- | --- |
| `index.html` | Page, wizard form and Content Security Policy |
| `styles.css` | Layout, dark mode, print stylesheet |
| `data.js` | Letter types, bureau addresses, source list |
| `letters.js` | Builds each letter's text from the form |
| `app.js` | Wizard, live preview, copy, download, print, localStorage |

## License

MIT. See [LICENSE](LICENSE). Copyright (c) 2026 Christopher Deeds.
