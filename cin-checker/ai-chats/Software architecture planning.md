# Software architecture planning

**Created:** 12/31/2026 22:43:19  
**Updated:** 12/31/2026 22:46:57  
**Exported:** 12/31/2026 22:47:52  
**Link:** [https://claude.ai/chat/6807c63d-52d6-3ad9-a755-71863a716457](https://claude.ai/chat/6807c63d-52d6-3ad9-a755-71863a716457)  

## User:

> 12/31/2026 22:43:35

Act as a senior software architect.
I want to develop the following application:

The task: build a CIN checker
Every Indian company has a 21-character Corporate Identity Number (CIN), for example L17110MH1973PLC019786. Every LLP has an LLPIN, for example AAA-1234. Build a web page where someone pastes a list of CINs and LLPINs, one per line, and gets back what each one means:

Valid or not (and if not, exactly what is wrong)
Company or LLP
Listed or unlisted
State
Year of incorporation
Company type (public, private, one-person company, government company, …)
Research the CIN format yourself. Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).
Before writing any code:

1. Understand the actual problem.
2. Identify the users and their requirements.
3. Convert the requirements into functional and non-functional requirements.
4. Identify the necessary modules.
5. Recommend a suitable technology stack.
6. Design the system architecture.
7. Identify possible edge cases, security risks and performance limitations.
8. Suggest the simplest scalable implementation.

Do not generate code yet.
Explain the architecture in beginner-friendly language and wait for my approval.

## Assistant:

> 12/31/2026 22:44:17

> Planning the flowchart layout and sections.
>
> - Weighing the plan for a reply in chat.
> - Updating memory
> - CIN 21 digit format company type codes PLC PTC OPC GOI SGC FLC FTC NPL ULL ULT GAP GAT
> - CIN state codes list OR OD CG CT UR UK TG TS LLPIN format AAA-1234 MCA
> - Weighing whether to mention a likely hiring assignment.
> - MCA new Registrar of Companies 16 February 2026 Delhi-II Mumbai-II Nagpur Kolkata-II Noida notification
> - Planning the validation warnings and LLPIN handling.
> - Planning the flowchart layout and sections.
> - **Done**

I researched the format first, because it shapes the whole design. No code yet.

## What the research shows

A CIN is six parts joined together:

| Position | Example | Meaning |
|---|---|---|
| 1 | `L` | Listed (`L`) or unlisted (`U`) |
| 2–6 | `17110` | Industry code |
| 7–8 | `MH` | State or registrar office code |
| 9–12 | `1973` | Year of incorporation |
| 13–15 | `PLC` | Company type |
| 16–21 | `019786` | Registration number |

- **Company types:** PTC is private, PLC public, OPC one-person, NPL not-for-profit (Section 8), FTC a foreign company's subsidiary, GOI central government-owned and SGC state government-owned. The others are FLC, GAP, GAT, ULL and ULT.
- **LLPIN:** three letters, a hyphen and four digits. It contains no state, year or type.
- **A recent trap:** new registrar offices started on 16 February 2026, and newer CINs can carry codes such as UW, DC, MR, ME and WR. An old state list would wrongly reject them.

## 1. The actual problem
Someone has a messy list of identifiers and wants to know what each one says, and which are wrong.

The important limit: **we can check the format, not whether the company exists.** That needs official records. The page should say "Valid format", not just "Valid".

## 2. Users and their needs
The likely users are accountants, company secretaries, analysts and compliance or operations staff. They need to paste many lines at once, spot bad rows quickly, understand why each failed and copy the results out.

## 3. Requirements
**Functional (what it does)**
- Accepts one identifier per line and detects CIN or LLPIN.
- Shows validity, with every error and its position (e.g. "characters 9–12: year 2091 is in the future").
- Shows company or LLP, listed status, state, year and company type.
- For LLPs, shows "Not encoded in LLPIN" for state, year and type.
- Offers a summary count, an "invalid only" filter and CSV download (my addition).

**Non-functional (how well it does it)**
- 1,000 lines should feel instant.
- Pasted data never leaves the browser.
- Works on phones and with a keyboard.
- Free to host, and code lists are easy to update.

## 4. Modules
1. **Input cleaner:** splits lines, trims spaces, uppercases.
2. **Type detector:** decides CIN, LLPIN or unrecognised.
3. **CIN checker** and **LLPIN checker:** apply the rules.
4. **Code tables:** states and company types, in one file.
5. **Results view:** table, filter, summary.
6. **CSV export.**

## 5. Technology stack

| Need | Choice | Why |
|---|---|---|
| Page | HTML, CSS, plain JavaScript | No framework or build step to learn |
| Logic | Separate JavaScript modules | Testable without the page |
| Tests | Node's built-in test runner | Nothing extra to install |
| Hosting | GitHub Pages | Free, and publishes from your repository |

There is no backend or database, since every answer comes from the text itself.

## 6. Architecture
Think of it as an assembly line inside your browser. GitHub Pages only hands over the files. The drawing below shows the flow.

> [Interactive Widget: cin_checker_data_flow]

The key design idea is that the **checking logic knows nothing about the screen**. Give it a line of text and it returns an answer, which makes it easy to test.

## 7. Edge cases, risks and limits

**Edge cases**

| Case | Proposed handling |
|---|---|
| Lowercase or surrounding spaces | Clean them and add a note |
| Spaces or symbols inside a CIN | Invalid, showing where |
| `AAA1234` without a hyphen | Accept and note the fix |
| Both old and new codes (OR/OD, TG/TS, UR/UT) | Accept both |
| Letter `O` typed for zero | Suggest the fix, but don't apply it silently |
| Future year, very old year (before 1850) or number `000000` | Invalid |
| Listed OPC | Valid format, with a warning that it's contradictory |
| GOI or SGC | Say "government company"; don't guess public or private |
| Duplicates and blank lines | Flag duplicates, skip blanks |
| Foreign LLP (FLLPIN) | Say it isn't supported, since I found no confirmed pattern |

**Security**
- **Script injection:** show pasted text as plain text, never as HTML.
- **Spreadsheet formula injection:** neutralise CSV cells starting with `=`, `+`, `-` or `@`.
- **Privacy:** no analytics or network calls with user data.

**Limits**
- Drawing thousands of table rows is likely to be the slow part, so show 500 per page and cap input at 10,000 lines.
- Code lists can go out of date. MCA can add codes, and my research relied partly on secondary websites, which don't always agree.
- The industry code is only checked for being five digits.

## 8. Simplest scalable implementation
1. Write the code tables and checking functions.
2. Test them with good, bad and edge-case examples.
3. Build the single page around them.
4. Publish on GitHub Pages with a short README listing the rules and sources.

If you later want to confirm that companies really exist, you can add a small backend that calls an official or paid data service. The checker stays as it is.

One note: several public GitHub projects already solve this exact task, so it may be a common take-home assignment. Build your own and be ready to explain each rule.

**Shall I build it as described?** Reply "approved", or tell me what to change.

---

**Sources:**

- [- What Is a CIN Number?](https://www.cashfree.com/blog/corporate-identification-number-cin/)
- [Corporate Identification Number (CIN) Explained: Importance, Usage and More](https://razorpay.com/rize/blogs/corporate-identification-number)
- [Corporate Identification Number (CIN) Explained: Importance, Usage and More](https://razorpay.com/rize/blogs/?p=789)
- [Rs. 2 lakh – Rs. 2 crore](https://www.bajajfinserv.in/what-is-cin)
- [Get the Tata Capital App to apply for Loans & manage your account. Download Now](https://www.tatacapital.com/hindi/blog/?p=47605)
- [cin number meaning](https://www.indiafilings.com/learn/cin-number-meaning)
- [Get the Tata Capital App to apply for Loans & manage your account. Download Now](https://www.tatacapital.com/blog/loan-for-business/what-is-cin-number/)
- [Get the Tata Capital App to apply for Loans & manage your account. Download Now](https://www.tatacapital.com/blog/loan-for-business/what-is-cin-number/?paged=88)
- [લોન માટે અરજી કરવા અને તમારા એકાઉન્ટને મેનેજ કરવા માટે ટાટા કેપિટલ એપ.હમણાં જ ડાઉનલોડ કરો](https://www.tatacapital.com/gujarati/blog/?p=47605)
- [લોન માટે અરજી કરવા અને તમારા એકાઉન્ટને મેનેજ કરવા માટે ટાટા કેપિટલ એપ.હમણાં જ ડાઉનલોડ કરો](https://www.tatacapital.com/gujarati/blog/loan-for-business/what-is-cin-number/)
- [লোনের জন্য আবেদন করতে এবং আপনার অ্যাকাউন্ট ম্যানেজ করতে টাটা ক্যাপিটাল অ্যাপ ব্যবহার করুন.এখন ডাউনলোড করুন](https://www.tatacapital.com/bengali/blog/loan-for-business/what-is-cin-number/?paged=5)
- [ಟಾಟಾ ಕ್ಯಾಪಿಟಲ್ ಆ್ಯಪ್ ಮೂಲಕ ಲೋನ್‌ಗೆ ಅಪ್ಲೈ ಮಾಡಿ ಮತ್ತು ನಿಮ್ಮ ಅಕೌಂಟ್ ನಿರ್ವಹಿಸಿ.ಈಗಲೇ ಡೌನ್ಲೋಡ್ ಮಾಡಿ](https://www.tatacapital.com/kannada/blog/loan-for-business/what-is-cin-number/?paged=7)
- [vakilsearch.com](https://vakilsearch.com/blog/?p=39513)
- [GitHub - areebaf29/cin-checker: Paste a list of Indian CINs and LLPINs and read back what each one means. · GitHub](https://github.com/areebaf29/cin-checker)
- [GitHub - dhruvpaleja/cin-checker: Paste Indian CINs/LLPINs and see what each one means: validity, listing, state, year, company type. · GitHub](https://github.com/dhruvpaleja/cin-checker)
- [GitHub - jyoh11/cin-checker: Batch validator and decoder for Indian MCA CINs and LLPINs · GitHub](https://github.com/jyoh11/cin-checker)
- [filesure-cin-checker/docs/VALIDATION_RULES.md at main · maximus16042002-cmyk/filesure-cin-checker · GitHub](https://github.com/maximus16042002-cmyk/filesure-cin-checker/blob/main/docs/VALIDATION_RULES.md)
- [GitHub - tarunikabs2025aids-rgb/cin-llpin-checker · GitHub](https://github.com/tarunikabs2025aids-rgb/cin-llpin-checker)
- [GitHub - krishna-kumar-mishra/cin-checker · GitHub](https://github.com/krishna-kumar-mishra/cin-checker)
- [GitHub - Nischoy/cin-checker · GitHub](https://github.com/Nischoy/cin-checker)
- [CIN & LLPIN Lookup: Decode and Verify a Company Number](https://ofinlegal.com/tools-calculators/cin-llpin-lookup/)
- [State Codes and CIN Format Guide](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/)
- [CIN Number: Meaning, Format and State Codes Explained](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html)
- [MCA to set up 03 new Regional Directorates (RDs) and 06 new Registrar of Companies (ROCs)](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210213&reg=3&lang=1)
- [MCA to Operationalise 3 Regional Directorates, 6 RoCs from Feb 16, 2026](https://dailypioneer.com/news/3-regional-directorates-six-rocs-to-be-operational-from-feb-26)
- [ROC Jurisdiction by State: Which ROC Covers Your Company](https://www.complianto.in/post/which-roc-office-covers-your-company/)
- [MCA establishes 03 new Regional Directorates (RDs) and 06 new Registrar of Companies (ROCs) - A2Z Taxcorp LLP](https://a2ztaxcorp.net/mca-establishes-03-new-regional-directorates-rds-and-06-new-registrar-of-companies-rocs/)
- [ROC Jurisdiction Re- alignment 2026](https://asbanka.com/wp-content/uploads/2026/05/2026-05-05_ROC_Jurisdiction_Re-alignment_carousel.pdf)
- [New ROC Jurisdictions in India (2026): Complete List & Effective Dates](https://www.registercompanyinindia.com/insights/roc-jurisdiction-restructuring-2026)
- [List of Registrar of Companies (RoC) in India](https://learn.cspratik.com/docs/other-resources/registrar-of-companies-roc-jurisdiction-list-india/)
- [What Is MCA? Its Role in Company Registration Explained](https://www.incorpx.io/blog/what-is-mca-role-company-registration)
- [New ROC Offices from February 2026: Complete Guide](https://www.incorpx.io/blog/new-roc-offices-2026-bifurcation-impact)
- [List of Companies in India by State: MCA Directory](https://www.taxcaller.com/companies/)

## User:

> 12/31/2026 22:44:38

Act as a senior software engineer.
Develop the following feature:
Technical requirements:

* Write clean, modular and readable code.
* Follow appropriate coding standards.
* Use meaningful variable and function names.
* Include input validation.
* Handle exceptions properly.
* Avoid unnecessary dependencies.
* Consider security and performance.
* Keep the code maintainable and reusable.

For every important function, explain:

1. What it does.
2. Why this approach was selected.
3. What inputs it accepts.
4. What output it produces.
5. What could go wrong.

Generate the implementation in manageable sections rather than dumping the entire project at once.

## Assistant:

> 12/31/2026 22:45:18

> Setting up the code tables and checks for section one.
>
> - Setting up the code tables and checks for section one.
> - **Done**

I'll build section 1, the checking logic, and test it before we touch the page.

> Checking the output format and the ID-pattern detection.
>
> - Updating memory
> - Write section 1 files and smoke test them
> - Checking the output format and the ID-pattern detection.
> - Presenting file(s)...
> - **Done**

Section 1 is ready: the checking logic. I ran a quick smoke test with valid, broken and blank inputs, and the results matched the rules.

- `codes.js` holds the state and company-type lists, so updating a code never means touching the logic.
- `validator.js` does the checking and knows nothing about the web page.
- `package.json` lets Node run these files for testing.

## The important functions

**`cleanIdentifier(rawText)`**
- **Does:** trims spaces and converts to uppercase.
- **Why:** pasted data is often messy, and these two fixes don't change the meaning.
- **Input:** a string.
- **Output:** `{ value, notes }`.
- **What could go wrong:** a non-string throws a `TypeError`, since that means a bug in our code.

**`detectType(value)`**
- **Does:** decides whether a line looks like a CIN, an LLPIN or neither.
- **Why:** a loose check lets a slightly wrong entry still get a specific error.
- **Input:** a cleaned string.
- **Output:** `'CIN'`, `'LLPIN'` or `'UNKNOWN'`.
- **What could go wrong:** a CIN cut to fewer than 15 characters is reported as unknown.

**`checkCin(value, currentYear)`**
- **Does:** checks all six parts and translates them into plain words.
- **Why:** it collects every error, so you can fix a row in one go. It stops early only if the length or characters are wrong, because positions would then be misleading.
- **Input:** a cleaned string, and optionally the year (useful for testing).
- **Output:** a result object with `valid`, `errors`, `notes`, `listed`, `state`, `year` and `companyType`.
- **What could go wrong:** a new MCA code would be rejected until added to `codes.js`. A made-up but well-formed CIN will pass.

**`checkLlpin(value)`**
- **Does:** checks the pattern and adds a missing hyphen.
- **Why:** an LLPIN carries little information, so one pattern is enough.
- **Input:** a cleaned string.
- **Output:** the same result shape, with state and year marked "Not encoded".
- **What could go wrong:** it can't tell whether the number was ever issued. Rejecting `0000` is my assumption.

**`checkIdentifier(rawText, currentYear)`**
- **Does:** runs cleaning, detection and checking. This is the only function the page needs.
- **Why:** one entry point keeps the page code simple and reusable.
- **Input:** one line of text.
- **Output:** one result object. Bad input gives `valid: false` rather than an exception.
- **What could go wrong:** very long lines are cut to 100 characters in the result. A blank line counts as unknown, so section 2 will skip blanks first.

Two small helpers, `findBadCharacters` and `checkDigits`, produce the position-based error messages.

## What's left
2. **Batch processing and tests:** many lines, blanks, duplicates and the 10,000-line limit.
3. **Web page:** input box, results table, filter and CSV download.
4. **Deployment:** GitHub Pages and the README.

Say **"next"** for section 2.

> File: [/mnt/user-data/outputs/cin-checker/js/validator.js](https://claude.ai/api/organizations/3b4fdb15-2371-46c9-bdff-4fd985f5b32e/conversations/6807c63d-52d6-3ad9-a755-71863a716457/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fcin-checker%2Fjs%2Fvalidator.js)

> File: [/mnt/user-data/outputs/cin-checker/js/codes.js](https://claude.ai/api/organizations/3b4fdb15-2371-46c9-bdff-4fd985f5b32e/conversations/6807c63d-52d6-3ad9-a755-71863a716457/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fcin-checker%2Fjs%2Fcodes.js)

> File: [/mnt/user-data/outputs/cin-checker/package.json](https://claude.ai/api/organizations/3b4fdb15-2371-46c9-bdff-4fd985f5b32e/conversations/6807c63d-52d6-3ad9-a755-71863a716457/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fcin-checker%2Fpackage.json)

## User:

> 12/31/2026 22:45:36

Act as a strict senior code reviewer.
Review the following code:
Evaluate it for:

1. Logical errors.
2. Incorrect assumptions.
3. Security vulnerabilities.
4. Poor coding practices.
5. Performance bottlenecks.
6. Memory inefficiencies.
7. Missing input validation.
8. Error-handling weaknesses.
9. Scalability problems.
10. Maintainability.

Do not automatically rewrite everything.
First identify the problems, explain why they matter, assign severity (Critical, High, Medium, Low), and then suggest targeted improvements.
Preserve the existing functionality unless a change is necessary.

## Assistant:

> 12/31/2026 22:46:04

> Running probes to confirm the bugs.
>
> - Running probes to confirm the bugs.
> - **Done**

You didn't attach any code, so I'm reviewing what I wrote in section 1, `validator.js` and `codes.js`. I'll probe it first so the findings are tested, not guessed.

> Working through the math.
>
> - Probe section 1 code for suspected defects
> - Working through the math.
> - **Done**

**Verdict: not ready to ship.** I found no Critical issues, but it misses a core requirement: saying exactly what is wrong. I confirmed findings 1, 3, 4, 5 and 7 by running the code.

## High

**1. Near-miss entries get a vague error** (logic)
`AAA-123`, a 14-character CIN and `AAA–1234` (en dash) all return "Not a CIN or LLPIN".
*Why it matters:* these are common copy and typing mistakes, and the user learns nothing.
*Fix:* turn dash variants into `-`. Decide the type by shape, so a line starting `L` or `U` plus a digit goes to `checkCin`, and a few letters plus digits goes to `checkLlpin`.

**2. No automated tests** (maintainability)
I only ran a throwaway script that isn't in the project.
*Why it matters:* any rule change can silently break another.
*Fix:* add `tests/validator.test.js` with `node:test`, covering every rule and every finding here.

## Medium

**3. A wrong character can pass as valid** (input validation)
`toUpperCase()` turns the long s (`ſ`) into `S`, so `ſGC` is accepted as `SGC`.
*Fix:* uppercase only `a-z`: `trimmed.replace(/[a-z]/g, (letter) => letter.toUpperCase())`.

**4. Invisible characters give a baffling error**
A zero-width space produces `Position 1: "" is not a letter or digit`.
*Fix:* name the character by its code, such as `U+200B`. Keep the line invalid.

**5. A bad `currentYear` disables the future-year check** (error handling)
With `NaN`, the year 9999 passes.
*Fix:* `if (!Number.isInteger(currentYear)) throw new TypeError(...)`.

**6. Result fields mix data with display text** (maintainability)
`year` is a number or "Not encoded in LLPIN", and `listed` is a sentence.
*Why it matters:* sorting, filtering and CSV export must compare strings.
*Fix:* use `true`, `false` or `null` and numbers, and let the page choose the wording.

**7. The length limit protects very little** (memory)
A 100,000-character line is trimmed, uppercased and kept whole in `result.input`. I said earlier that long lines are cut in the result, but only `value` is.
*Fix:* check the length first and store a shortened `input`.

**8. Some rules rest on weak evidence** (assumptions)
The newer registrar codes and the rejection of `CG` come from secondary sources. Rejecting `0000` is my own assumption.
*Fix:* confirm against MCA data, and note each unconfirmed rule in the README.

## Low
- **Year boundary:** the limit uses the device's clock and time zone, so a new CIN can be rejected around 1 January. Using the India time year fixes the time zone part.
- **Exported internals:** `checkCin` and `checkLlpin` expect cleaned strings but don't say so. Add a comment or stop exporting them.
- **Trimming:** spaces are removed without a note, although the plan promised one.
- **Messages:** errors are plain strings, so tests depend on exact wording. Short error codes would help.

## Other areas
- **Security:** nothing exploitable yet, as there is no page. It must show input with `textContent` and neutralise CSV formulas, because `input` is returned raw.
- **Performance and scale:** the patterns are simple and each line is handled independently. The real risk is table drawing, which isn't written yet.
- **Worth keeping:** separate code tables, no dependencies, and all errors collected in one pass.

I'd fix 1–5 and 7 before section 2, and 6 before the page depends on those fields. **Shall I apply these as targeted edits, with tests?** If you meant other code, paste it and I'll review that.

## User:

> 12/31/2026 22:46:32

Act as a senior performance engineer.
Analyse the following implementation:
[PASTE CODE]
Identify:

* Time complexity.
* Space complexity.
* Repeated or unnecessary operations.
* Database query inefficiencies.
* Memory usage issues.
* Possible concurrency problems.

Suggest improvements without sacrificing correctness.
Compare the original and improved approaches.
Explain the trade-offs and provide a benchmarking strategy to measure whether the improvement actually works.

## Assistant:

> 12/31/2026 22:46:57

> Deciding whether to benchmark the validator before and after changes.
>
> - Deciding whether to benchmark the validator before and after changes.
> - **Done**

No code came through where `[PASTE CODE]` is, so I'm analysing the same `validator.js`. I'll benchmark the original against an improved copy, leaving your file unchanged.

> Judging the measurement's reliability.
>
> - Benchmark original against improved copy
> - Judging the measurement's reliability.
> - **Done**

The code is already fast enough. The improved copy checked 10,000 mixed lines in a median of **9.7 ms, against 12.6–15.1 ms** originally (two runs, Node 22). That saving is too small for anyone to notice, so only cheap, safe changes are worth making.

## Complexity
For `n` lines of average length `L`:

| Area | Result |
|---|---|
| Time | O(n × L). A valid line is at most 21 characters, so this is effectively O(n) |
| Space | O(n × L), because every result keeps its original line |
| State and type lookups | O(1) |
| Database queries | None, as there is no database |
| Concurrency | No problems: no shared data changes and nothing is asynchronous |

The one future concurrency-like risk is in the page: a very large paste could freeze the screen while it works and draws.

## What to improve

| Issue | Original | Improved | Trade-off |
|---|---|---|---|
| `findBadCharacters` builds several arrays for every CIN, even clean ones | Splits, maps and filters each time | One pattern test first, then the detailed scan only if it fails | One extra line, and bad lines are scanned twice |
| Huge lines are processed before the length check | Trims and uppercases all of it | Rejects anything over 1,000 characters immediately | The original text is shortened, and a short identifier buried in heavy padding is rejected |
| The current year is looked up on every line if not supplied | One `Date` per line | Batch code gets it once and passes it in | None of note. I didn't benchmark this one |

For 100 lines of 100,000 characters each, the median fell from 1.18 ms to 0.01 ms. The two versions gave identical results on the seven sample types in the mixed test.

I would **not** add caching for duplicates or a background thread (Web Worker) yet. Both add complexity without a measured need.

## Benchmarking strategy
1. **Check correctness first:** run old and new on the same inputs and require identical results, apart from intended changes.
2. **Use realistic sizes:** 100, 1,000 and 10,000 lines, plus all-invalid and huge-line cases.
3. **Warm up, then repeat:** I used 10 warm-up and 30 timed runs. Compare the median and the 95th percentile (the slow cases).
4. **Alternate the order:** run old-first and new-first, so neither benefits from going second. I haven't done this yet.
5. **Measure the real page:** once it exists, time checking and drawing separately in the browser, including on a slow phone.

My memory readings aren't reliable enough to quote: Node may have freed the results before measuring. Use browser heap snapshots while the results are still on screen.

**Suggested target:** 10,000 lines checked and the first page drawn in under 1 second on a phone. The first two changes are small enough to include with the review fixes, if you want me to apply them.

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
