# Claude.md — Build a JLPT N2 Reading Practice Web App

## Goal
Build a mobile-friendly web app for practicing Japanese reading comprehension in a style that closely matches the JLPT N2 reading section.

The app must focus on:
- realistic JLPT N2 reading experience
- clear timing for each reading type
- automatic stop when time expires
- vocabulary preview before reading
- detailed answer review after submission
- easy content management through JSON files
- simple UI optimized for both desktop and mobile

Do not reproduce copyrighted official JLPT questions verbatim.
Create original reading passages and questions that closely follow JLPT N2 style, difficulty, and structure.

---

## Core Product Requirements

### 1. Reading styles to support
Support the following passage/question styles commonly seen in JLPT N2 reading practice:

- 短文読解 (short passage)
- 中文読解 (medium passage)
- 長文読解 (long passage)
- 統合理解 / 比較読解 (comparison / integrated reading)
- 情報検索 (information search: notices, ads, schedules, instructions, forms)

Each reading item must have:
- its own timer
- its own passage
- 1 or more multiple-choice questions
- answer explanation in Vietnamese
- full Vietnamese translation
- strategy tips for that exact passage type

---

### 2. Timer behavior
Each reading item must have a configurable time limit from JSON.

Behavior rules:
- Show countdown clearly at the top while doing the reading
- Timer starts only after user finishes the vocabulary preview and presses “Start Reading”
- When timer reaches 0:
  - immediately lock all answer inputs
  - stop the reading attempt
  - auto-submit that reading item even if the user did not press submit
  - mark unanswered questions as incorrect
  - show a message such as: “Hết thời gian. Bài đã được nộp tự động.”
- The timer must continue accurately even if the user switches tabs briefly
- On mobile, timer must remain visible and sticky

---

### 3. Vocabulary preview before reading
Before each reading passage starts, show a “pre-reading vocabulary memory” screen.

This screen should include:
- important vocabulary that appears in the passage
- kana reading
- Vietnamese meaning
- optional short usage hint
- simple reveal/hide interaction so learner can try to recall meaning first

This stage is for preparation, not testing.
It must have a button:
- “Bắt đầu đọc hiểu”
Only after pressing this button does the reading timer begin.

Recommended UI:
- word card list
- tap to reveal meaning
- optional “show all meanings” button
- optional furigana toggle

---

### 4. Submission and review
When the user submits manually or when auto-submit happens due to timeout, show a full review page.

The review page must include:

#### A. Score summary
- total correct / total questions
- percentage
- time used
- whether it was manual submit or auto-submit due to timeout

#### B. Correct answers
For each question:
- question text
- user’s selected answer
- correct answer
- result badge: correct / incorrect / unanswered

#### C. Vietnamese explanation
For each question, show:
- why the correct answer is correct
- why the other options are wrong
- which sentence / paragraph in the passage is the evidence
- short Vietnamese explanation, easy to understand

#### D. Vietnamese translation
Show:
- full Vietnamese translation of the passage
- ideally separated by paragraph
- preserve paragraph structure

#### E. Test-taking tips
Show a section:
- “Mẹo làm bài”
Include passage-specific strategy, such as:
- how to locate key sentence
- how to identify contrast markers
- how to eliminate distractors
- how to handle time pressure for that passage type

#### F. Vocabulary review
Show again the pre-reading vocabulary with:
- Japanese
- kana
- Vietnamese meaning
- sample clue from passage if available

---

## Content and Data Model

### 5. JSON-based content
All reading content must be stored in JSON so new reading sets can be added without editing source code.

Use a structure like:
- one file per reading set
or
- one combined file containing many reading items

The app must load JSON dynamically from a local `/data` folder.

Need:
- easy parsing
- validation
- graceful error handling if a JSON file is malformed

---

### 6. Minimum JSON fields
Each reading item should support these fields:

- id
- level
- title
- type
- recommendedTimeSec
- intro
- vocabPreview
- passage
- questions
- fullTranslationVi
- tipsVi
- explanationMeta

Definitions:
- `type`: short / medium / long / integrated / info-search
- `recommendedTimeSec`: timer in seconds
- `vocabPreview`: list of key words shown before reading
- `passage`: paragraph array, not one giant string
- `questions`: multiple choice questions
- `fullTranslationVi`: full Vietnamese translation
- `tipsVi`: list of strategy tips in Vietnamese

---

## Tech Stack Requirements

### 7. Preferred stack
Use:
- React
- TypeScript
- Vite
- Tailwind CSS

Reason:
- fast
- simple
- good for mobile-first UI
- easy JSON-driven rendering

Do not introduce unnecessary backend for the first version.
Everything should run locally as a static frontend app.

Optional:
- localStorage for saving progress
- dark mode toggle
- furigana toggle

---

## UI / UX Requirements

### 8. UI principles
The design must be:
- simple
- clean
- readable
- mobile-first
- distraction-free

Avoid flashy styling.
Use a layout suitable for learners who need focus.

Must include:
- large readable Japanese text
- enough line height
- clear paragraph separation
- sticky timer header
- sticky submit button on mobile when needed
- large tap targets
- minimal but polished colors

Recommended pages:
1. Home / reading list
2. Vocabulary preview
3. Reading test page
4. Result / review page

---

### 9. Mobile optimization
The app must work well on phones.

On mobile:
- single-column layout
- timer fixed at top
- options easy to tap
- submit button easy to reach
- no horizontal scrolling
- long passages remain readable
- preserve whitespace and paragraph spacing

---

## Functional Details

### 10. Reading page behavior
On reading page:
- show title
- show reading type
- show recommended time
- show countdown
- show passage paragraphs
- show questions below passage
- allow selecting one answer per question
- include a manual “Nộp bài” button
- optionally include a confirmation modal before manual submission

When time runs out:
- no confirmation modal
- submit immediately

---

### 11. Review page behavior
For each question, show:
- question number
- question text
- all 4 options
- highlight correct answer
- indicate user choice
- explanation in Vietnamese
- evidence sentence or paragraph reference

Also show:
- passage translation
- vocabulary review
- strategy tips

---

### 12. Content realism
Create reading content that feels close to JLPT N2.

Use:
- natural Japanese
- realistic length by passage type
- vocabulary and grammar near N2 range
- familiar N2 contexts such as:
  - school
  - work
  - notices
  - public information
  - social life
  - opinions / essays
  - short business communication
  - instructions / schedules / forms

Question styles should test:
- main idea
- writer’s opinion
- detail lookup
- implication
- referent of a phrase
- comparison across sources
- choosing best action from information search documents

Do not make the writing too literary or too casual.
Stay exam-like.

---

## Quality Requirements

### 13. Accuracy rules
All answer explanations must be grounded in the passage.
Do not use vague explanations.

Every explanation must include:
- exact evidence location
- reasoning chain in Vietnamese
- why distractors are wrong

The translation must be faithful, natural Vietnamese.
Do not translate too loosely.

The vocabulary preview words must actually appear in the passage.

---

## Suggested Folder Structure

### 14. Project structure
Use a clean structure like this:

- src/
  - components/
    - Timer.tsx
    - VocabPreview.tsx
    - PassageView.tsx
    - QuestionCard.tsx
    - ResultSummary.tsx
    - ReviewPanel.tsx
  - pages/
    - HomePage.tsx
    - PracticePage.tsx
    - ResultPage.tsx
  - types/
    - reading.ts
  - utils/
    - timer.ts
    - scoring.ts
    - storage.ts
    - validation.ts
  - data/
    - n2-set-001.json
    - n2-set-002.json
  - App.tsx
  - main.tsx

---

## TypeScript Types

### 15. Define proper types
Create strong TypeScript interfaces for:
- reading item
- vocab preview item
- passage paragraph
- question
- option
- explanation metadata
- result state

Use strict typing.
Do not use `any` unless absolutely necessary.

---

## Validation Rules

### 16. Validate JSON data
Before rendering a reading item, validate:
- required fields exist
- recommendedTimeSec is positive
- each question has exactly 4 options
- answerIndex is from 0 to 3
- vocab words are unique enough
- passage paragraphs are not empty
- translation exists
- explanations exist

If invalid:
- show a friendly error state
- do not crash the app

---

## First Implementation Scope

### 17. Build MVP first
Build the first version with:
- reading list page
- JSON loading
- vocabulary preview screen
- timed reading page
- auto-submit on timeout
- result review page
- one or two sample JSON reading sets
- responsive mobile layout

Do not overengineer.
Keep code modular and clean.

---

## Nice-to-have Features
After MVP, optionally add:
- progress history in localStorage
- filter by reading type
- filter by difficulty
- furigana on/off
- randomize question order
- exam mode vs practice mode
- dark mode
- bookmarked difficult words

---

## Output Expectations
When generating code:
- produce production-quality React + TypeScript code
- keep components small and readable
- comment only where helpful
- avoid unnecessary complexity
- ensure responsive behavior
- ensure timer logic is robust

Also generate:
- sample JSON content
- basic styling
- README with run instructions

Remember:
This product should feel like a focused JLPT N2 reading trainer, not a generic quiz app.