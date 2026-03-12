# IntoTheLLMs Workshop

An interactive single-page web app for teaching agentic AI workflows with live OpenRouter-powered explanations.

This project lets you:

- generate a workflow from a business prompt
- present the workflow step by step like a live demo
- teach each step with an AI-powered Playground
- compare behavior with and without an `AGENTS.md` style instruction layer

## What Is In This Repo

This repo is intentionally simple.

- `index.html`
  The full app structure and all sections of the interface.
- `styles.css`
  The complete visual system, layout, responsive behavior, and UI styling.
- `script.js`
  The workflow rendering logic, OpenRouter API integration, Playground logic, comparison logic, and interaction handling.

There is no backend in this repo. It is a static frontend app.

## Main Features

### 1. Workflow Generator

Enter a business request and an OpenRouter API key.

The app asks OpenRouter to generate a structured agentic workflow with:

- title
- summary
- objective
- trigger
- execution mode
- risk level
- final outcome
- 5 to 8 workflow steps

Each step includes:

- agent name
- node type
- tool/app
- action
- output
- handoff
- checks

### 2. Workflow Visualizer

The generated workflow is shown like a workflow board.

You can:

- move step by step
- auto-play the flow
- open a fullscreen workflow view
- click nodes to inspect them
- use keyboard shortcuts during presentation

Keyboard shortcuts:

- `Left` / `Right`: move between steps
- `Space`: toggle auto-play
- `T`: switch theme
- `Esc`: close fullscreen

### 3. AI Playground

The Playground is built for teaching and exploration.

It uses the same OpenRouter API key you enter in the main form and can generate:

- simple explanations
- student-friendly lessons
- walkthrough scripts
- mini quizzes
- audience Q&A
- exploration prompts
- coaching prompts
- what-if scenarios

The Playground supports:

- audience selection
- mode selection
- workflow or step scope
- explanation depth
- learning style
- mission cards like `Explain Simply`, `Quiz Me`, `Story Mode`, `What If?`, and `Coach Me`

### 4. AGENTS.md Comparison

The final section compares two runtime conditions:

- without an instruction file
- with an `AGENTS.md` style instruction file

This is useful when teaching:

- why structured agent guidance matters
- how harness rules change outputs
- how instruction layers improve consistency and quality

## How To Run

Because this app calls the OpenRouter API from the browser, it should be served over a local HTTP server.

Do not rely on opening `index.html` directly with `file://` if your browser blocks API requests or CORS behavior.

### Option 1: Python

If Python is installed:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

### Option 2: Node

If you prefer a Node-based static server:

```bash
npx serve .
```

Then open the URL shown in the terminal.

## How To Use

### Generate a workflow

1. Open the app in a browser.
2. Enter your OpenRouter API key.
3. Enter a business workflow prompt.
4. Click `Generate workflow`.

### Teach with the Playground

1. Go to the Playground section.
2. Pick the active step or use the full workflow.
3. Choose an audience, mode, depth, and learning style.
4. Click a mission card or write your own prompt.
5. Click `Generate learning guide`.

### Compare with and without instruction files

1. Scroll to the comparison section.
2. Enter a prompt.
3. Click `Generate both views`.

## OpenRouter Notes

This app expects an OpenRouter API key in the UI.

Important details:

- the key is entered in the browser at runtime
- the key is not hardcoded in the source
- if `Remember key in this browser` is enabled, the key is stored in browser local storage
- the default model field uses `openrouter/auto`

## Recommended Demo Flow

If you are using this repo in a workshop:

1. Start with a simple business prompt.
2. Generate the workflow.
3. Walk through the visualizer step by step.
4. Open the Playground and ask the AI to explain one step simply.
5. Switch to quiz mode and test the audience.
6. End with the `AGENTS.md` comparison to explain why instruction layers matter.

## Project Structure

```text
.
├── index.html
├── script.js
├── styles.css
└── README.md
```

## Customization

You can customize the app by editing:

- `index.html` for structure and section content
- `styles.css` for colors, spacing, layout, and component styles
- `script.js` for prompts, workflow rendering behavior, OpenRouter request handling, and Playground features

## Notes

- This repo is frontend-only.
- There is no database.
- There is no server-side key handling.
- Internet access is required for OpenRouter-powered features.

## Repository Goal

This repository is meant to be clear enough for:

- workshops
- demos
- learning sessions
- rapid experimentation with agentic workflow teaching interfaces

If someone opens this repo for the first time, they should be able to:

1. understand what the project does
2. run it locally
3. enter an OpenRouter key
4. generate a workflow
5. use the Playground to teach it live
