# Mock platform implementation checklist — round 1

## History continuation
- [x] Add a History past-paper reference centre for the released June 2024 standard 4HI1/01 and 4HI1/02 papers, linking the relevant Germany, Cold War and Russia question parts and corresponding official mark schemes. Answers and self-marks save per student with conflict detection.
- [x] Verify and index June 2023 standard 4HI1/01 and June 2024 regional 4HI1/01R and 4HI1/02R with matching official mark schemes; 30 question-part references across five paper/mark-scheme pairs in total. Filter by year, topic, marks, type and variant.
- [x] Verify and add June 2023 standard 4HI1/02 and regional 4HI1/01R and 4HI1/02R; 44 question-part references across eight paper/mark-scheme pairs in total.
- [x] Preserve explicitly submitted PPQ attempts separately from editable drafts, with account-scoped storage and idempotent submission retries. Attempts are self-assessed.
- [ ] Add performance trends and recommendations, and verify conflict recovery and layouts on authenticated devices. AI marking and PDF imports remain unavailable.
- [ ] Index and verify remaining 2019–2026 series and variants. Unverified links are excluded rather than inferred.
- [ ] Add and verify further paper series and variants, private import and owner verification, progress history, examiner-report insights and authenticated device checks. Official text and private documents are not included.
- [ ] Connect AI marking for past papers only after question-specific criteria and permissions are verified. Existing self-marking remains available.
- [x] Add an examiner contract for nine original History mock questions, with server-owned assessment objectives and validation of model feedback and answer excerpts.
- [x] Add opt-in Cloudflare-first/Groq-fallback adapters and an authenticated endpoint for submitted original mock answers. Explicit consent covers both providers; marking is disabled by default.
- [x] Reserve each provider call against application caps of 20 per day overall and five per student, including fallback calls. Production requests fail closed unless Supabase atomic updates are configured.
- [ ] Verify provider plan, free-tier limits, privacy terms, live request compatibility, cross-device behaviour and marking quality before enabling. Request caps cannot guarantee that provider accounts are not billed.
- [ ] Add provider usage/cost monitoring, owner controls in the UI and durable AI feedback history.
- [ ] Obtain independently marked benchmark responses and measure examiner accuracy; no reliability claim is currently supported.
- [x] Add two original timed History practice papers (Germany/Cold War 60 marks; Russia investigation 30 marks), with simulated extracts, self-assessed review, navigation, flags and separate account-scoped session persistence.
- [x] Add nine original paper questions with evidence, model answers, objectives, indicative guidance, common mistakes and improvement advice.
- [ ] Expand and independently review the question bank; these nine questions do not constitute comprehensive coverage. The simulated Russia timing is subject to school confirmation.
- [x] Archive the previous History mock and its answers when starting a new attempt; show archived answers and self-marks. A full archive blocks replacement rather than deleting attempts.
- [ ] Allow students to resume an archived unfinished mock, and test archive behaviour across real devices. The archive currently holds at most 100 attempts.
- [x] Add a versioned, account-scoped History workshop draft endpoint with conflict rejection and separate timed-practice storage.
- [x] Autosave and restore source comparisons and essay plans by topic in the Study Platform. Drafts are limited to 5,000 characters per field.
- [x] Test draft sanitisation, account separation, conflict rejection and restoration through the targeted frontend and backend suites.
- [ ] Complete exam-specific 6/8/16-mark practice, model answers and paper simulations. School-specific Russia mock requirements still need confirmation.
- [ ] Expand and independently verify the History question bank, revision notes and evidence.
- [ ] Complete the responsive redesign and authenticated desktop, mobile and tablet browser checks.
- [ ] Test actual cross-device use and interrupted-network recovery. Conflicting edits are rejected and require the student to copy their draft before reloading.
- [ ] Continue to Computer Science after History is complete.

## Implemented
- [x] Inspect existing study curriculum, account-scoped workspace, timetable integration, Science and Economics entry points.
- [x] Add a reusable subject workspace displaying existing curriculum entries for selected subjects.
- [x] Add six original History planning prompts, a Computer Science base converter and a Mathematics fraction exercise.
- [x] Add focused tests for converter validation, fraction parsing and question identifiers.

## Outstanding
- [ ] Locate the private AW4 topic list and January 2027 timetable, render and inspect embedded images, and verify the manifest, exam dates and paper specifications. The source PDFs were not found in the project workspace. Existing manifest entries are labelled awaiting verification in the new view.
- [ ] Build complete History, Computer Science and Mathematics centres, including persistent progress, exam simulations, verified coverage and the requested question banks.
- [ ] Build the remaining subject tools, shared exam engine, search and library, personalised recommendations, and administrative content controls.
- [ ] Complete the design system, dashboard and navigation redesign, accessibility and interaction audit.
- [ ] Install project dependencies in a writable environment and run the complete server suite, production build, browser and accessibility checks. Capture before/after screenshots.
- [ ] Perform independent review and resolve findings.

History timed-practice answers can be saved; the other new tools do not store answers or calculate readiness. None assigns an official grade. Curriculum entries use the pre-existing manifest; the source audit identified several remaining scope distinctions.

## Round 2 update
- [x] Located the topic list and timetable PDFs in Downloads. Text extraction confirms broad categories, but History page 4 contains images and the timetable needs visual table inspection. Neither document was copied into the application.
- [x] Corrected the curriculum heading and explicitly warned that entries are not confirmed mock coverage.
- [x] Added an interactive AND, OR, XOR and NOT gate explorer.
- [x] Installed server dependencies: server suite 66 passed, 0 failed; focused practice tests 3 passed, 0 failed.
- [ ] Inspect source images and verify individual manifest entries and dates.
- [ ] Complete client installation, production build, browser inspection and screenshots. The first client installation failed when npm could not write its default cache.

The wider platform mission remains incomplete. Only the History timed session persists answers; the practice tools do not assign official grades.
- [x] Visually reviewed all seven topic-list pages and the mock timetable. History topics span pages 4–5; PE details are on page 6. Original documents stay in ignored temporary storage.
- [x] Added 60 original History questions, 12 revision notes and 21 timeline entries; indicative points are not official mark schemes. The timed activity uses the first 24 questions.
- [x] Added seven Geography topic summaries, 14 original multiple-choice questions and seven written prompts. Geography responses are not yet saved.
- [x] Added seven Business topic summaries, 15 original multiple-choice questions, seven written prompts and three worked calculation exercises. Business responses are not yet saved.
- [x] Added two original English Language passages, four reading questions and six written activities; added generated Further Mathematics exercises. These are introductory practice, not complete or verified exam coverage, and answers are not yet saved.
- [x] Added mathematics and computer-science generators, truth tables and trace exercises, opt-in verified exam entries and account-scoped topic self-assessment.
- [x] Added Computer Science notes, 39 original multiple-choice questions and 13 written prompts across 13 broad topic areas. These responses are not yet saved.
- [x] Added History timed practice with navigation, flags, written self-assessment and an account-scoped saved session. Last-edit persistence on browser shutdown is best-effort; this is not a verified official mock or a complete History bank.
- [x] Added onboarding choices for mathematics teaching group and Chinese pathway, plus pathway selection in subject workspaces. Existing timetable sessions are retained.
- [x] Added account-scoped narrow updates for topic status and exam addition. Adding an exam reschedules affected unfinished generated sessions and rejects conflicts with fixed or manual work.
- [ ] Extend the verified timetable to remaining papers, including optional triple-science extensions and distinct language pathways.
- [ ] Explain the confirmed French Paper 2/3 Topic E exclusion, Physics exclusions, Drama Section B exclusion and partially specified Psychology language development; do not claim complete syllabus verification.
- [ ] Connect all subject practice attempts and essay work to account-scoped progress, recommendations and mock exams.
- [ ] Complete all remaining phases in the implementation brief. The current work is an incremental foundation, not the requested complete platform.

## Checkpoint verification
- Backend suite: 68 tests passed, including isolated student topic, exam and History-session persistence checks.
- Revision data and logic: 24 tests passed; these include structural checks and selected calculations, not a comprehensive examination of every statement.
- React component checks: three History persistence interactions, one onboarding sequence and one English Language interaction passed in jsdom.
- Production frontend build passed after the latest integration.
- Actual desktop/mobile/iPad browser screenshots and authenticated end-to-end checks remain outstanding. The local frontend-start command was rejected by the execution environment's policy.
- An independent reviewer checked the Business, Geography and Computer Science answer keys; full independent curriculum and History accuracy review is still outstanding.
- The requested orchestration stopped on its second round after a timeout and review requested changes. This checklist does not represent completion of that orchestration.
