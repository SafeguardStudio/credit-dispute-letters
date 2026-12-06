/* Credit Dispute Letter Maker: letter text.
   Pure functions: state in, plain text out. Missing values become [Bracketed blanks]. */
(function () {
  "use strict";
  var D = window.CDL;

  function t(x) { return (x == null ? "" : String(x)).trim(); }
  function v(x, blank) { return t(x) || "[" + blank + "]"; }
  function todayLong() {
    return new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  }
  function bureauOf(s) { return D.BUREAUS[s.bureau] || D.BUREAUS.equifax; }
  function typeOf(id) { for (var i = 0; i < D.TYPES.length; i++) if (D.TYPES[i].id === id) return D.TYPES[i]; return D.TYPES[0]; }

  var EXAMPLE_NAME = "Jane Q. Example";
  function isExample(s) { return t(s.name) === EXAMPLE_NAME; }

  function senderBlock(s) {
    var lines = [v(s.name, "Your full name"), v(s.street, "Street address")];
    var cityLine = [t(s.city), [t(s.st), t(s.zip)].filter(Boolean).join(" ")].filter(Boolean).join(", ");
    lines.push(cityLine || "[City, State ZIP]");
    if (t(s.phone)) lines.push(t(s.phone));
    if (t(s.email)) lines.push(t(s.email));
    return lines;
  }

  function idLines(s) {
    var ssn = t(s.ssn4).replace(/\D/g, "").slice(-4);
    return [
      "Date of birth: " + v(s.dob, "Date of birth"),
      "Social Security number: " + (ssn ? "XXX-XX-" + ssn : "[Last 4 digits of your SSN]")
    ];
  }

  function acctLine(s) {
    var n = t(s.acctNum);
    if (/^\d{1,4}$/.test(n)) n = "ending in " + n;
    return n ? "Account number: " + n : "Account number: [Account number, last 4 digits is enough]";
  }

  function recipient(s) {
    if (s.type === "bureau") return bureauOf(s).dispute;
    if (s.type === "idtheft") return bureauOf(s).identity;
    var name = t(s.company) || "[Company name]";
    var addr = t(s.toAddress);
    return [name].concat(addr ? addr.split(/\r?\n/).map(t).filter(Boolean) : ["[Mailing address from your credit report, statement or collection notice]"]);
  }

  function explanation(s, blank) {
    var e = t(s.explanation);
    return e || "[" + (blank || "Explain what is wrong, and why, in your own words") + "]";
  }

  var OUTDATED = "This item is too old to be reported. Under § 605(a) of the Fair Credit Reporting Act (15 U.S.C. § 1681c(a)), accounts placed for collection or charged off (§ 1681c(a)(4)) and other adverse items (§ 1681c(a)(5)) generally may not be reported more than seven years. For a delinquent account, that seven-year period starts 180 days after the delinquency began (§ 1681c(c)(1)). The date of first delinquency on this account was ";

  function reasonPara(s) {
    switch (s.reason) {
      case "notmine":
        return "This account does not belong to me. I did not open it, authorize it, or benefit from it.";
      case "balance":
        return "The balance or status being reported is wrong. It currently shows: " + v(s.reportedVal, "What your report shows") + ". The correct information is: " + v(s.correctVal, "What it should show") + ".";
      case "duplicate":
        return "This account appears more than once in my credit file, which overstates what I owe. Please identify the duplicate listing and delete it.";
      case "late":
        return "A late payment is being reported for " + v(s.when, "Month(s) and year(s) reported late") + ". I believe this was reported in error, and my enclosed records show the payment was made on time.";
      case "outdated":
        return OUTDATED + v(s.when, "Month and year of first delinquency") + ", so it should no longer appear.";
      default:
        return "The information reported for this account is inaccurate or incomplete.";
    }
  }

  function numbered(items) {
    return items.map(function (x, i) { return (i + 1) + ". " + x; });
  }

  function enclosures(s) {
    var out = [];
    switch (s.type) {
      case "bureau":
        out.push("Copy of the page of my credit report showing the disputed item, with the item marked");
        out.push({
          notmine: "Copies of any letters or records showing I have no relationship with this company",
          balance: "Copies of statements, payment records or a payoff letter showing the correct balance or status",
          duplicate: "Copies of the report pages showing both listings",
          late: "Copies of statements or bank records showing the payment(s) were made on time",
          outdated: "Copy of the report page or collection letter showing the date of first delinquency"
        }[s.reason] || "Copies of documents that support my explanation");
        out.push("Copy of my government-issued photo ID and a recent proof of address (such as a utility bill)");
        break;
      case "furnisher":
        out.push("Copy of the page of my credit report showing the disputed item, with the item marked");
        out.push("Copies of statements, payment records or other documents that support my dispute");
        out.push("Copy of any earlier correspondence about this account");
        break;
      case "validation":
        out.push("Copy of your first notice or letter to me (I am keeping the original)");
        break;
      case "goodwill":
        out.push("Copy of my most recent account statement");
        out.push("Copy of any documents that explain what happened (for example, proof of a hospital stay or layoff)");
        break;
      case "p4d":
        out.push("Copy of your most recent notice or statement about this account");
        out.push("Two copies of this letter, so you can sign one and return it to me");
        break;
      case "idtheft":
        out.push("Copy of my government-issued photo ID");
        out.push("Copy of proof of my current address (such as a utility bill or lease)");
        out.push("Copy of my FTC Identity Theft Report from IdentityTheft.gov" + (t(s.policeReport) ? ", and my police report" : ""));
        out.push("Copy of the page of my credit report with the fraudulent item(s) marked");
        break;
    }
    return out;
  }

  function buildBody(s) {
    var L = [], b = bureauOf(s), co = v(s.company, "Company name");
    var ds = daysSince(s.noticeDate), late30 = ds !== null && ds > 30;
    switch (s.type) {
      case "bureau":
        L.push("Re: Request for reinvestigation of disputed information (FCRA § 611, 15 U.S.C. § 1681i)");
        L.push("");
        L.push("To Whom It May Concern:");
        L.push("");
        L.push("I am writing under § 611 of the Fair Credit Reporting Act (15 U.S.C. § 1681i) to dispute information in my credit file at " + b.short + ". Please investigate the item below.");
        L.push("");
        L.push("DISPUTED ITEM");
        L.push("Company reporting it: " + co);
        L.push(acctLine(s));
        L.push("");
        L.push("WHY I AM DISPUTING IT");
        L.push(reasonPara(s));
        L.push(explanation(s));
        L.push("");
        L.push("WHAT I AM ASKING YOU TO DO");
        numbered([
          "Conduct a reasonable reinvestigation, free of charge, within 30 days of receiving this letter (§ 1681i(a)(1)(A)).",
          "Send this dispute, with the documents I enclosed, to the company that reported the item (§ 1681i(a)(2)).",
          "Delete the item, or correct it, if it is inaccurate, incomplete, or cannot be verified (§ 1681i(a)(5)(A)).",
          "Send me the written results and a copy of my updated credit report (§ 1681i(a)(6)).",
          "If you keep the item, send me a description of how you verified it, including the name, address and phone number of each company you contacted (§ 1681i(a)(6)(B)(iii) and (a)(7))."
        ]).forEach(function (x) { L.push(x); });
        L.push("");
        L.push("Thank you for your prompt attention.");
        break;

      case "furnisher":
        L.push("Re: Direct dispute of information you report to credit bureaus (FCRA § 623(a)(8), 15 U.S.C. § 1681s-2(a)(8); Regulation V, 12 C.F.R. § 1022.43)");
        L.push("");
        L.push("To the Credit Reporting Dispute Department:");
        L.push("");
        L.push("This is a direct dispute notice. I am disputing the accuracy of information that you report about me to the consumer reporting agencies (credit bureaus), as permitted by 15 U.S.C. § 1681s-2(a)(8) and 12 C.F.R. § 1022.43.");
        L.push("");
        L.push("ACCOUNT");
        L.push("Company: " + co);
        L.push(acctLine(s));
        L.push("");
        L.push("WHAT I AM DISPUTING AND WHY");
        L.push(reasonPara(s));
        L.push(explanation(s));
        L.push("");
        L.push("WHAT I AM ASKING YOU TO DO");
        numbered([
          "Conduct a reasonable investigation and review all of the documents I enclosed (12 C.F.R. § 1022.43(e)(1)–(2)).",
          "Report the results of your investigation to me in writing within the time a credit bureau would have had (30 days, or 45 in some cases) (15 U.S.C. § 1681s-2(a)(8)(E)(iii); 12 C.F.R. § 1022.43(e)(3)).",
          "If you find the information is inaccurate, promptly notify every credit bureau you sent it to and give them the correction (15 U.S.C. § 1681s-2(a)(8)(E)(iv); 12 C.F.R. § 1022.43(e)(4)).",
          "Stop reporting any information you know, or have reasonable cause to believe, is inaccurate (15 U.S.C. § 1681s-2(a)(1)(A))."
        ]).forEach(function (x) { L.push(x); });
        L.push("");
        L.push("Thank you for your prompt attention.");
        break;

      case "validation":
        L.push("Re: Debt validation request (FDCPA § 809, 15 U.S.C. § 1692g)");
        L.push("Collector's reference or account number: " + (t(s.acctNum) || "[Number on the collector's notice]"));
        L.push("Original creditor named in your notice: " + v(s.origCreditor, "Original creditor, if listed"));
        L.push("Amount you say I owe: " + v(s.debtAmount, "Amount on their notice"));
        L.push("");
        L.push("To Whom It May Concern:");
        L.push("");
        L.push("I received your first notice about this debt on " + v(fmtDate(s.noticeDate), "Date you received their notice") + ". This letter is my written dispute of the debt and my request for validation under § 809 of the Fair Debt Collection Practices Act (15 U.S.C. § 1692g)." + (late30 ? "" : " It is sent within the 30-day period.") + " It is not an acknowledgment that I owe this debt, a promise to pay, or a waiver of any of my rights.");
        L.push("");
        L.push(explanation(s, "Optional: say why you dispute the debt (for example, \"I do not recognize this debt\" or \"the amount is wrong\")"));
        L.push("");
        L.push("Please send me:");
        numbered([
          "Verification of the debt, or a copy of any judgment (15 U.S.C. § 1692g(a)(4)), including how the amount you claim was calculated.",
          "The name and address of the original creditor (15 U.S.C. § 1692g(a)(5)).",
          "Documents showing you are authorized to collect this debt, such as the assignment or sale records."
        ]).forEach(function (x) { L.push(x); });
        L.push("");
        L.push("" + (late30 ? "I ask that you stop collecting the disputed debt until you mail me this verification (see 15 U.S.C. § 1692g(b))." : "Under 15 U.S.C. § 1692g(b), you must stop collecting the disputed debt until you mail me this verification.") + " If you report this account to any credit bureau, you must report it as disputed (15 U.S.C. § 1692e(8)). Please send all further communication about this debt to me in writing at the address above.");
        break;

      case "goodwill":
        L.push("Re: Goodwill adjustment request, account " + (t(s.acctNum) ? "ending " + t(s.acctNum).slice(-4) : "[last 4 digits]"));
        L.push("");
        L.push("Dear " + co + " Customer Relations:");
        L.push("");
        L.push("I am writing to ask for a goodwill adjustment on my account. I understand the late payment(s) for " + v(s.when, "Month(s) and year(s) of the late payment") + " were reported accurately, and I take responsibility for them. I am asking as a courtesy, not as something I am owed.");
        L.push("");
        L.push(explanation(s, "Briefly explain what happened (for example, a medical emergency or job loss) and how you fixed it"));
        L.push("");
        L.push("Where my account stands now: " + v(s.standing, "For example: paid on time every month since, or paid in full"));
        L.push("");
        L.push("A late payment on my credit reports is making it harder for me to reach my financial goals. I respectfully ask that you remove the late payment notation(s) on this account from my credit reports with all three bureaus. I know there is no obligation to do so, and I would be grateful for your consideration.");
        L.push("");
        L.push("Please let me know your decision in writing. Thank you for your time and for being a company I have valued doing business with.");
        break;

      case "p4d":
        L.push("Re: Settlement offer, payment in exchange for deletion of credit reporting");
        L.push("Account / reference number: " + (t(s.acctNum) || "[Number on their notice]"));
        L.push("Original creditor: " + v(s.origCreditor, "Original creditor, if known"));
        L.push("");
        L.push("To Whom It May Concern:");
        L.push("");
        L.push("I would like to resolve this account. I am offering " + v(s.offerAmount, "Your offer amount") + " as payment toward the balance of " + v(s.debtAmount, "Balance they claim") + ", on the condition that you agree in writing to ask Equifax, Experian and TransUnion to delete this account from my credit reports.");
        L.push("");
        L.push("I understand that no law requires you to agree to this, and that the credit bureaus discourage deleting accurate information. If you cannot agree to deletion, please tell me in writing and I will not send any payment.");
        L.push("");
        L.push("Proposed terms:");
        numbered([
          "I will pay " + v(s.offerAmount, "Your offer amount") + " within 10 days after I receive this letter signed by you.",
          "Within 30 days after you receive payment, you will ask each credit bureau to delete this account entirely, and you will confirm in writing that you have done so.",
          "You will treat the account as settled in full, with no remaining balance, and will not sell or transfer it or pursue me for any remainder.",
          "This agreement is not an admission that I owe the debt, and it is for settlement purposes only."
        ]).forEach(function (x) { L.push(x); });
        L.push("");
        L.push("If you agree, please sign below and return a copy to me. I will not send payment until I have your signed agreement.");
        L.push("");
        L.push("AGREED:");
        L.push("");
        L.push("______________________________   ____________________");
        L.push("Name and title                   Date");
        break;

      case "idtheft":
        L.push("Re: Request to block information resulting from identity theft (FCRA § 605B, 15 U.S.C. § 1681c-2)");
        L.push("");
        L.push("To Whom It May Concern:");
        L.push("");
        L.push("I am a victim of identity theft. Under § 605B of the Fair Credit Reporting Act (15 U.S.C. § 1681c-2), I ask " + b.short + " to block the reporting of the information below. As the law requires, I am sending:");
        L.push("");
        L.push("1. Proof of my identity: copies of my photo ID and proof of address.");
        L.push("2. A copy of my identity theft report: FTC Identity Theft Report " + (t(s.ftcReport) ? "number " + t(s.ftcReport) : "[FTC report number]") + " from IdentityTheft.gov" + (t(s.policeReport) ? ", and police report " + t(s.policeReport) : "") + ".");
        L.push("3. The information I want blocked:");
        L.push("   Company: " + co);
        L.push("   " + acctLine(s));
        L.push("4. My statement: the information identified above is not information relating to any transaction by me.");
        L.push("");
        L.push("WHAT HAPPENED");
        L.push(explanation(s, "Explain how you found out and what you know (dates, what you did next)"));
        L.push("");
        L.push("Please block this information within 4 business days of receiving this letter and notify the company that reported it, as required by 15 U.S.C. § 1681c-2(a) and (b). Please confirm the block to me in writing and send me a copy of my updated credit report.");
        L.push("");
        L.push("Thank you for your prompt attention.");
        break;
    }
    return L;
  }

  function daysSince(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t(iso));
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]), now = new Date();
    now.setHours(0, 0, 0, 0);
    return Math.round((now - d) / 86400000);
  }

  function fmtDate(iso) {
    var x = t(iso);
    if (!x) return "";
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(x);
    if (!m) return x;
    return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  }

  function build(s) {
    var L = [];
    senderBlock(s).forEach(function (x) { L.push(x); });
    if (s.type === "bureau" || s.type === "idtheft") {
      L.push("");
      idLines(s).forEach(function (x) { L.push(x); });
    }
    L.push("");
    L.push(todayLong());
    L.push("");
    L.push("SENT BY CERTIFIED MAIL, RETURN RECEIPT REQUESTED");
    L.push("Certified Mail number: [from your receipt]");
    L.push("");
    recipient(s).forEach(function (x) { L.push(x); });
    L.push("");
    buildBody(s).forEach(function (x) { L.push(x); });
    L.push("");
    L.push("Sincerely,");
    L.push("");
    L.push("");
    L.push("______________________________");
    L.push(v(s.name, "Your full name"));
    L.push("");
    L.push("Enclosures:");
    enclosures(s).forEach(function (x) { L.push("- " + x); });
    return L.join("\n").replace(/U\.S\.C\. /g, "U.S.C.\u00a0").replace(/C\.F\.R\. /g, "C.F.R.\u00a0").replace(/§ /g, "§\u00a0");
  }

  var EXAMPLES = {
    common: {
      name: EXAMPLE_NAME, street: "123 Example Street", city: "Anytown", st: "NV", zip: "00000",
      phone: "", email: "", dob: "January 1, 1980", ssn4: "0000"
    },
    bureau: {
      company: "Example Card Bank", acctNum: "1234", reason: "late", when: "March 2025", bureau: "equifax",
      explanation: "I paid this bill by bank transfer on March 3, 2025, two days before the due date. My bank statement shows the payment cleared on March 4, but the account was reported 30 days late."
    },
    furnisher: {
      company: "Example Card Bank", acctNum: "1234", reason: "balance",
      toAddress: "Attn: Credit Reporting Disputes\nPO Box 0000\nAnytown, ST 00000",
      reportedVal: "$2,400 past due", correctVal: "$0, paid in full on June 12, 2025",
      explanation: "I paid this account in full on June 12, 2025. My confirmation is enclosed, but the account still shows a balance."
    },
    validation: {
      company: "Sample Recovery Services LLC", acctNum: "SRS-000000", origCreditor: "Example Card Bank",
      toAddress: "PO Box 0000\nAnytown, ST 00000", debtAmount: "$1,860.00", noticeDate: "",
      explanation: "I do not recognize this debt and I do not know how the amount was calculated."
    },
    goodwill: {
      company: "Example Card Bank", acctNum: "1234", when: "January 2025",
      toAddress: "Attn: Customer Relations\nPO Box 0000\nAnytown, ST 00000",
      standing: "Paid on time every month since February 2025",
      explanation: "I have been a customer for eight years and had never been late before. In January 2025 I was in the hospital for a week and missed the due date. I paid as soon as I was home and set up autopay so it can't happen again."
    },
    p4d: {
      company: "Sample Recovery Services LLC", acctNum: "SRS-000000", origCreditor: "Example Card Bank",
      toAddress: "PO Box 0000\nAnytown, ST 00000", debtAmount: "$1,860.00", offerAmount: "$930.00",
      explanation: ""
    },
    idtheft: {
      company: "Example Card Bank", acctNum: "1234", bureau: "experian", ftcReport: "000000000", policeReport: "",
      explanation: "I found this account when I pulled my free credit report on October 5, 2026. I never opened it. I reported the theft to the FTC at IdentityTheft.gov on October 6, 2026."
    }
  };

  window.CDLLetters = {
    build: build,
    enclosures: enclosures,
    isExample: isExample,
    daysSince: daysSince,
    fmtDate: fmtDate,
    todayLong: todayLong,
    EXAMPLES: EXAMPLES,
    typeOf: typeOf
  };
})();
