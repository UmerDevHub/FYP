---
name: human-ui
description: Use when building or changing any Vehicle 360 screen or component. Gives the project's design guide - an original look for a car dealership, usable states, labels, focus and phone width. The look itself is free.
---
# Human-type UI for Vehicle 360

Build every screen as if a designer who knows used-car dealerships made it, for people in Pakistan who buy and sell used cars.

## Before you build
1. Read docs/design.md.
2. Say in one sentence what the one job of this screen is and who uses it.
3. Read one finished screen and the UI kit (apps/web/src/components/ui.jsx). Reuse before you add.

## The look
- It is free: colours, fonts, spacing, corners, shadows, gradients, animations, icons and layout.
- It is original. Never copy another company's site.
- Pick one direction and use it on every screen. Put its colours and fonts in apps/web/src/index.css.

## Keep
- Loading, error and empty states. A visible label on every input and a visible focus ring. Works at 360 px width.
- Status and results use a word; colour and icons support it. Readable contrast. Staff buttons at least 44 px high.
- Animations respect reduced motion.
- The same data, fields, buttons and role checks as before.
- No lorem ipsum and no invented testimonials or numbers.

## After you build
1. What does the eye see first, and is it the right thing?
2. Can I do the main job without instructions?
3. What happens when data is missing, slow or wrong?
4. Use the plain-copy skill for the words, and tell me which states you checked and which you could not.
