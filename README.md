# Flagsmith sign-up button experiment

A small, single-page demo that uses the Flagsmith JavaScript SDK to test two
sign-up button labels. It also includes a browser-based visitor simulator for
generating sample exposure and conversion events.

## What is being tested

- **Version A:** “Get started free”
- **Version B:** “Join now”
- **Success:** the visitor clicks the sign-up button. The click is sent as the
  `signup_button_click` event.

## How Flagsmith is used

- The multivariate flag is `signup_button_cta`.
- The experiment metric is the occurrence of `signup_button_click`, with
  direction “up”.
- The “Signup button copy test” experiment allocates 50% to each variation.
- The app identifies each browser with a persistent, randomly generated
  identifier before evaluating the experiment flag. The simulator uses a
  separate unique identifier for every simulated visitor.
- Experiment exposures are recorded when the app calls
  `getExperimentFlag('signup_button_cta')`; conversion events are flushed to
  Flagsmith after clicks and after the simulation.

The experiment is configured in the Flagsmith Development environment. The
environment key must be supplied locally; do not commit real keys or CLI
credentials.

## Run locally

1. Install Node.js and npm.
2. Install the project dependencies:

   ```sh
   npm install
   ```

3. Copy `.env.example` to `.env.local` and set
   `VITE_FLAGSMITH_ENVIRONMENT_KEY` to the client-side environment key for your
   Flagsmith environment.
4. Start the development server:

   ```sh
   npm run dev
   ```

Open the local URL printed by Vite. The sign-up button renders the assigned
variation once Flagsmith has initialized. Use **Simulate 300 visitors** to
generate a batch of sample visitors and conversion events.

## Simulated traffic

The simulator creates 300 distinct synthetic identities in the browser,
evaluates the experiment for each, and records a button-click conversion for
every third visitor. This is **simulated traffic**, not real customer behavior;
do not use it to draw product conclusions or treat it as production data.

## Local files and credentials

`.env.local`, other `.env.*` files (except the committed `.env.example`),
`flagsmith.env`, `flagsmith.json`, common key/certificate files, and
credential/login files such as `credentials.json`, `*.token`, `.netrc`, and
`.npmrc` are listed in `.gitignore`. The Flagsmith CLI login is kept in the
user's home-directory configuration, not in this project. Never copy admin API
keys, login state, or other credentials into committed files.
