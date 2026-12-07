# P1 prototype: one-answer screens (not part of the app)

Source of the web preview for proposal P1 in [`../../design-decisions.md`](../../design-decisions.md) § C. Kept here so the prototype isn't lost. Port it into `app/src/` only after P1 is approved and the spec is updated.

- `AnswerScreen.tsx`: the proposed shared component.
- `preview.tsx`: the preview entry, with design A and design B side by side, an English/Korean toggle and a 200% text toggle. English copy and the language toggle are preview-only.
- `ScreenLayout` change also needed: an `actionsAtBottom` prop (content `flexGrow: 1`, actions `marginTop: 'auto'`). With it, actions sit at the bottom of the screen when content is short, and still scroll at 200%.

## Family loop prototype ("Ask my family", brainstorm, not a proposal yet)

- `FamilyReview.tsx`: the family member's review page. It shows her screenshot, the AI opinion in English, optional preset notes, and three answers: it's a scam / it's safe / I'll call her.
- In `preview.tsx`, section C: scam answer → 가족에게 물어보기 → "don't do anything until Sam answers" → family page → her answer screen. Home shows a waiting or answered card.
- Open questions: who the family members are, how they're notified (text, email or push), and whether family can see items she didn't send.
