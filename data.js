/* Credit Dispute Letter Maker: reference data.
   Every address and citation below was checked against an official source on CHECKED_ON.
   See the "Sources" section in index.html and the table in README.md. */
(function () {
  "use strict";

  var CHECKED_ON = "December 5, 2026";

  var BUREAUS = {
    equifax: {
      id: "equifax",
      short: "Equifax",
      dispute: ["Equifax Information Services LLC", "P.O. Box 740256", "Atlanta, GA 30374-0256"],
      disputeSrc: "https://www.equifax.com/personal/help/article-list/-/h/a/how-do-i-correct-or-dispute-inaccuracies-on-my-credit-reports-by-mail-1/",
      identity: ["Equifax", "P.O. Box 105069", "Atlanta, GA 30348-5069"],
      site: "https://www.equifax.com/personal/credit-report-services/"
    },
    experian: {
      id: "experian",
      short: "Experian",
      dispute: ["Experian", "P.O. Box 4500", "Allen, TX 75013"],
      disputeSrc: "https://www.experian.com/blogs/ask-experian/credit-education/faqs/instructions-for-disputing-by-mail/",
      identity: ["Experian", "P.O. Box 9554", "Allen, TX 75013"],
      site: "https://www.experian.com/disputes/main.html"
    },
    transunion: {
      id: "transunion",
      short: "TransUnion",
      dispute: ["TransUnion Consumer Solutions", "P.O. Box 2000", "Chester, PA 19016-2000"],
      disputeSrc: "https://www.transunion.com/credit-disputes/dispute-your-credit/mail-or-phone",
      identity: ["TransUnion Fraud Victim Assistance Department", "P.O. Box 2000", "Chester, PA 19016"],
      site: "https://www.transunion.com/credit-disputes/dispute-your-credit"
    }
  };
  var IDENTITY_ADDRESS_SRC = "https://www.identitytheft.gov/Steps/";

  var REASONS = [
    { id: "inaccurate", label: "Information is inaccurate or incomplete" },
    { id: "notmine", label: "Not mine / I don't recognize this account" },
    { id: "balance", label: "Wrong balance or account status" },
    { id: "duplicate", label: "Duplicate account (listed more than once)" },
    { id: "late", label: "Late payment reported in error" },
    { id: "outdated", label: "Outdated item (older than the 7-year limit)" }
  ];

  var TYPES = [
    {
      id: "bureau",
      title: "Dispute with a credit bureau",
      law: "FCRA § 611 · 15 U.S.C. § 1681i",
      desc: "Ask Equifax, Experian or TransUnion to reinvestigate an item that is wrong, not yours, a duplicate, a late payment reported in error, or too old.",
      who: "a credit bureau",
      timeline: "The bureau has 30 days from receiving your letter to investigate (45 if you send more relevant information during those 30 days) and 5 business days after that to send you the results."
    },
    {
      id: "furnisher",
      title: "Dispute directly with the company reporting it",
      law: "FCRA § 623 · 15 U.S.C. § 1681s-2(a)(8) · Reg V, 12 C.F.R. § 1022.43",
      desc: "Write to the lender, card issuer or collector that supplies the information. Best used together with a bureau dispute.",
      who: "the company that reports the item",
      timeline: "The company must finish its investigation and report back to you within the same 30 days (or 45) that a credit bureau would have."
    },
    {
      id: "validation",
      title: "Debt validation request to a collector",
      law: "FDCPA § 809 · 15 U.S.C. § 1692g",
      desc: "Ask a debt collector to prove the debt is yours and the amount is right. Send it in writing within 30 days of receiving their first notice.",
      who: "a debt collector",
      timeline: "You must dispute in writing within 30 days of receiving the collector's validation notice. If you do, the collector must stop collecting the disputed debt until it mails you verification."
    },
    {
      id: "goodwill",
      title: "Goodwill deletion request",
      law: "No legal right · a polite request",
      desc: "Ask a lender to remove an accurate late payment as a courtesy. Works best with a good history and a one-time problem.",
      who: "a lender",
      timeline: "There is no legal deadline and no guarantee. Many lenders reply in 2 to 6 weeks."
    },
    {
      id: "p4d",
      title: "Pay-for-delete offer",
      law: "Not required by law · bureaus discourage it",
      desc: "Offer to pay a collection account in exchange for a written promise to delete it. Collectors are free to say no, and many do.",
      who: "a collector",
      timeline: "There is no legal deadline. Never pay until you have the agreement in writing."
    },
    {
      id: "idtheft",
      title: "Identity theft block",
      law: "FCRA § 605B · 15 U.S.C. § 1681c-2",
      desc: "If an account was opened by an identity thief, ask a bureau to block it. You need an FTC Identity Theft Report from IdentityTheft.gov.",
      who: "a credit bureau",
      timeline: "The bureau must block the information within 4 business days of receiving your proof of identity, your identity theft report, the items to block, and your statement."
    }
  ];

  var SOURCES = [
    ["FCRA § 611: reinvestigation (30 days, 45-day extension, 5-business-day notices, deletion, statement of dispute)", "15 U.S.C. § 1681i", "https://www.law.cornell.edu/uscode/text/15/1681i"],
    ["FCRA § 605: 7-year and 10-year reporting limits; 180-day rule for when the period starts", "15 U.S.C. § 1681c(a), (c)", "https://www.law.cornell.edu/uscode/text/15/1681c"],
    ["FCRA § 605B: block of information resulting from identity theft (4 business days)", "15 U.S.C. § 1681c-2", "https://www.law.cornell.edu/uscode/text/15/1681c-2"],
    ["FCRA § 603(q)(4): what counts as an “identity theft report”", "15 U.S.C. § 1681a(q)(4)", "https://www.law.cornell.edu/uscode/text/15/1681a"],
    ["FCRA § 623: duties of furnishers; right to dispute directly with a furnisher", "15 U.S.C. § 1681s-2(a)(1), (a)(8), (b)", "https://www.law.cornell.edu/uscode/text/15/1681s-2"],
    ["Regulation V: direct disputes (what a furnisher must investigate, where to send it, what to include)", "12 C.F.R. § 1022.43", "https://www.law.cornell.edu/cfr/text/12/1022.43"],
    ["FDCPA § 809: validation of debts (30-day window, collector must pause collection)", "15 U.S.C. § 1692g(a)–(c)", "https://www.law.cornell.edu/uscode/text/15/1692g"],
    ["FDCPA § 807(8): reporting a disputed debt without saying it is disputed", "15 U.S.C. § 1692e(8)", "https://www.law.cornell.edu/uscode/text/15/1692e"],
    ["Regulation F: validation information and the validation period", "12 C.F.R. § 1006.34", "https://www.law.cornell.edu/cfr/text/12/1006.34"],
    ["Free security freezes", "15 U.S.C. § 1681c-1(i)", "https://www.law.cornell.edu/uscode/text/15/1681c-1"],
    ["Lawsuits for FCRA violations", "15 U.S.C. §§ 1681n, 1681o", "https://www.law.cornell.edu/uscode/text/15/1681n"]
  ];

  window.CDL = {
    CHECKED_ON: CHECKED_ON,
    BUREAUS: BUREAUS,
    IDENTITY_ADDRESS_SRC: IDENTITY_ADDRESS_SRC,
    REASONS: REASONS,
    TYPES: TYPES,
    SOURCES: SOURCES
  };
})();
