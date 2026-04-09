# IPL Wall Calendar

This project is an interactive wall calendar built with Next.js and React. The goal was to keep the visual language close to a printed hanging calendar while making the planning surface genuinely useful with date selection, note grouping, labels, color markers, and responsive behavior.

This README explains the project like a product walkthrough.

## Overview

The calendar is built around three ideas:

- keep the look close to a physical wall calendar
- attach notes directly to dates and ranges instead of using a generic notes box
- support a richer note system without adding any backend

Everything is frontend-only and browser-persisted using `localStorage`.

## Visual direction

The UI is split into two clear parts:

- a poster-like hero section on top
- a calendar and notes planning section below

The hero section uses IPL-themed monthly team posters. I chose IPL teams because the season already has strong team identities, colors, and visual associations that work naturally in a collectible calendar format. Rather than repeating the same image every month, each month gets a different team treatment so the calendar feels more thematic and more memorable.

## Notes model

The notes system is context-driven.

There are three note modes:

- `Monthly note`
  When there is no active date or range selection, the note area works as the note for the current month.

- `Date note`
  When a single date is selected, the note area becomes date-focused.

- `Range note`
  When a start date and end date are selected, the note area becomes range-focused.

This makes the notes section feel tied to the calendar itself rather than behaving like a disconnected textarea.

## Labels

Each saved note can have a label.

Labels are used in:

- the note legend
- the selected-date note chips
- delete confirmation dialogs

This makes multiple notes easier to distinguish, especially when a single day is associated with more than one note.

## Colors

Each saved note gets a color.

The color system is used in:

- note chips
- legend entries
- day markers on the calendar
- the active note area accent

The goal is to make note relationships visually obvious. If a note appears in the legend and on the calendar, the shared color helps connect them immediately.

## Multiple notes on the same day

The app supports more than one note being associated with a selected date context.

If a day is part of multiple notes:

- the day cell shows stacked colored dots
- clicking the date shows the notes that include that day
- `+ Add note` creates another separate note for that date

This avoids the overwrite problem where a second note would otherwise replace the first one.

## Legend

The notes area contains a legend for saved notes relevant to the current month.

Each legend item includes:

- a color marker
- a label

The legend also acts as navigation. Clicking an item re-opens that note context.

## Date selection behavior

The selection flow works like this:

- first click selects a start day
- second click selects an end day
- if the second click is earlier, the range is reordered automatically
- clicking outside the active interaction area clears the selection

This keeps range selection simple and touch-friendly.

## Delete behavior

There are two destructive flows:

- `Delete note`
  Removes a single saved note

- `Reset`
  Clears the entire saved calendar state

Both actions show confirmation warnings before applying changes.

### Delete note

Deleting an individual note removes:

- the note content
- the note label
- the note color
- its visual markers in the calendar

### Reset

Reset is intentionally broader than just clearing the current selection.

It removes:

- monthly notes
- date notes
- range notes
- labels
- note colors
- persisted browser state

So in practice, Reset behaves like clearing the local frontend store for this calendar.

## Why IPL teams?

The monthly hero area is themed around IPL teams because:

- team identities are already color-rich and visually distinctive
- the IPL season naturally fits a month-by-month collectible calendar idea
- it makes the calendar feel custom instead of generic
- team themes bring personality to the top poster area without needing a backend or external content model

## Responsiveness

The layout is responsive across desktop and smaller screens.

On larger screens:

- the whole UI reads like one hanging printed sheet
- the poster and month grid remain visually integrated
- notes and calendar sit side by side in the lower section

On smaller screens:

- spacing and type compress appropriately
- the hero still reads as a calendar cover
- the notes and grid remain usable without desktop-only interactions

## Persistence

There is no backend or API.

The project stores state in browser `localStorage`, including:

- current month
- date selections
- monthly notes
- date and range notes
- labels
- note colors

This keeps the app simple and fully frontend-driven.

## Tech stack

- Next.js
- React
- TypeScript
- CSS in `app/globals.css`
- `localStorage` for persistence

## Project structure

- `app/page.tsx`
  Main page entry

- `app/layout.tsx`
  Global layout and Lexend font setup

- `app/globals.css`
  Global styles, responsive layout rules, poster styling, notes UI, and interactions

- `components/wall-calendar.tsx`
  Main calendar component and interaction logic

- `public/calendar-hero.svg`
  Local hero asset used during the visual iterations. We can keep a single image for every month but removed this feature just to add feel to every month change.

## How to run

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

For a production build:

```bash
npm run build
npm start
```

## Feature summary

- physical wall calendar-inspired layout
- IPL-themed monthly poster section
- month navigation
- date and range selection
- monthly notes
- date notes
- range notes
- labels for notes
- color-coded note markers
- multiple note indicators on the same day
- note legend
- multiple note handling for selected-date context
- per-note delete with warning
- full reset with warning
- responsive layout
- browser persistence

## Final note

The project is intentionally frontend-only, but the interactions were designed as if this were a real product rather than just a static mockup. The aim was to preserve the tactile quality of a printed wall calendar while making it genuinely useful as an interactive planning component.
