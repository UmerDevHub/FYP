# Design guide (Proposal: the SRDS has no visual requirements)

On 29 November 2026 Umer removed the limits on the look, so that a new design can be made. Colours, fonts, sizes, spacing, corners, shadows, gradients, animations, icons and layouts are free. Only the "Keep" part below still holds.

## The brief

- Subject: a multi-branch used-car dealership. Cars come from private sellers and are inspected before they are sold.
- Public site: help a buyer trust a car enough to visit the showroom. Staff area: finish an inspection fast and without mistakes.
- A new design may keep or replace the petrol and yellow look, the price tag and the number-plate badge.

## Keep (so that the site stays usable and correct)

- The design is original. No copy of another company's site, and no photos, logos or fonts without permission.
- Text is easy to read: contrast at least 4.5 to 1 for normal text, 3 to 1 for large text and icons.
- Every input has a visible label. The focus outline stays visible. The Tab key reaches everything. Staff buttons are at least 44 px high.
- A status or a result is always a word; colour and icons only support it.
- Every screen has loading, error and empty states and works at 360 px width. The inspection form works on a tablet.
- A screen shows the same data, buttons and fields as before. The inspection report stays on the car page and can be printed.
- Animations respect reduced motion (already handled in index.css).
- No new library without asking Umer.

## How to change the look

- Put the colours, fonts and sizes of the new design in apps/web/src/index.css, so the whole site changes in one place. All of Tailwind's own classes (bg-blue-600, rounded-2xl, shadow-lg, p-5, gradients) work too.
- Change the shared elements in apps/web/src/components (Button, Field, Badge, Dialog, Table, PriceTag and so on), then the header and footer, then each page.

## The present look (a starting point, not a rule)

- Colours: petrol #0E3A4A, plate yellow #F3C13A, ink #17262E, paper #F4F5F3. Results: pass #1F7A4D, warn #8F5400, fail #B3261E, info #1B5F8A.
- Fonts: Barlow Semi Condensed for headings and prices, Source Sans 3 for text (@fontsource packages, served from our own server).
- Page width 1152 px. Small corners, 1 px borders, photos 4 to 3. Demo pictures are drawn.

## Words

- Name things the way the user does: "Sell your car", not "Vehicle disposal request".
- A button says what will happen: "Send sell request", "Save draft", "Approve and list". Keep one name for one action everywhere.
- An error says what went wrong and how to fix it: "Enter the year." An empty state gives the next step.
- No invented reviews, numbers or customers.
