# Design guide (Proposal: the SRDS has no visual requirements)

## The goal

A complete, interactive, attractive and professional website for AK Motors, a used-car dealership with several branches. A visitor should trust a car enough to come to the showroom. Staff should work fast and without mistakes.

## Everything is open

Any colour, font, size, spacing, corner, shadow, gradient, glass effect, icon, picture, video, 3D effect, animation, scroll effect, hover effect, card, slider, layout, light theme or dark theme. The present look may be kept, changed or replaced completely.

## Ideas to make it attractive

- Home: a large hero with a car, a search bar on it, browse by body type and price, the newest cars, how selling works.
- Cars: photo cards with hover effects, filters as chips, smooth loading, grid or list view.
- Car page: a large gallery with full screen and swipe, a price bar that stays in view, the inspection report as a visual score.
- Sell your car: a form in steps with a progress bar.
- Login and register: half picture, half form.
- Staff, manager and admin: a side menu with icons, cards with counts, clean tables, status badges with colour.
- Everywhere: page transitions, smooth buttons, skeleton loading, toasts, friendly empty pages.

## What makes it professional

- One direction for the colours and fonts on every screen.
- Clear, readable text and real photos of good quality.
- It looks good on a phone, a tablet and a laptop.
- Forms show their labels, and every page shows something good while it loads, when it is empty and when something fails.
- It works with the keyboard and for people who turn animations off.
- It has its own identity, so people remember AK Motors.

## Where to change it

- Colours, fonts and sizes: apps/web/src/index.css. All of Tailwind's classes work.
- Shared elements: apps/web/src/components. Then the header and footer in apps/web/src/app, then each page in apps/web/src/features.

## The present look (a starting point)

- Colours: petrol #0E3A4A, plate yellow #F3C13A, ink #17262E, paper #F4F5F3. Results: pass #1F7A4D, warn #8F5400, fail #B3261E, info #1B5F8A.
- Fonts: Barlow Semi Condensed for headings and prices, Source Sans 3 for text.

## Words

- Plain and friendly. A button says what will happen: "Send sell request", "Save draft", "Approve and list".
- An error says how to fix it: "Enter the year." An empty page gives the next step.
