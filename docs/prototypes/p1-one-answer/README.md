# P1 prototype: one-answer screens (not part of the app)

Source of the web preview for proposal P1 in [`../../design-decisions.md`](../../design-decisions.md) § C. Kept here so the prototype isn't lost. Port it into `app/src/` only after P1 is approved and the spec is updated.

- `AnswerScreen.tsx`: the proposed shared component.
- `preview.tsx`: the preview entry, with design A and design B side by side, an English/Korean toggle and a 200% text toggle. English copy and the language toggle are preview-only.
- `ScreenLayout` change also needed: an `actionsAtBottom` prop (content `flexGrow: 1`, actions `marginTop: 'auto'`). With it, actions sit at the bottom of the screen when content is short, and still scroll at 200%.
