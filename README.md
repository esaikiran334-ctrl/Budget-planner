# Smart Budget Planner for Public

A client-side budgeting application for planning household finances, tracking expenses, and learning everyday money basics.

## Features

- Monthly budget planning with an editable 50/30/20 allocation.
- Family member information and an adjustable family food budget estimate, included within Needs.
- Expense tracking with dashboard summaries and charts.
- English, Kannada, and Hindi interfaces.
- Indian rupee formatting and other display currency options.
- Responsive layout with local browser storage for preferences and expenses.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Vite prints the local development URL after startup.

## Build and preview

```bash
npm run build
npm run preview
```

## Data and configuration

The app stores preferences and expense records in the browser's `localStorage`. It does not currently use a backend or database. No environment variables are required.

Sample preferences and expenses are defined in `src/data.ts`.

## GitHub Pages

For the first deployment, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. After that, every push to `main` builds and deploys the site to [GitHub Pages](https://esaikiran334-ctrl.github.io/Budget-planner/). The Vite base path and router basename are configured for this repository.
