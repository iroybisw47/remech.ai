# CLAUDE.md — remech ai

## Project Overview

**remech ai** is a React web app that renders organic chemistry reaction mechanism diagrams. Users describe a reaction in natural language, Claude API returns structured JSON describing molecules and electron flow, RDKit.js generates 2D molecular structures, and React SVG components compose the final diagram with curved arrows.

## Stack

- **React 18** + **Vite** (dev server, build)
- **RDKit.js** (`@rdkit/rdkit`) — WASM-based cheminformatics for SMILES→SVG
- **Anthropic SDK** (`@anthropic-ai/sdk`) — Claude API for reaction analysis
- **Pure SVG** — all diagram rendering (no canvas)

## Commands

```bash
npm run dev      # Start Vite dev server
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # ESLint
```

## Architecture (Three-Specialist Flow)

```
User Input → Claude API (JSON) → RDKit.js (molecule SVGs) → React SVG (composed diagram)
```

See `docs/architecture.md` for the full pipeline.

## Directory Structure

```
src/
  api/             Claude API integration
    CLAUDE.md      API-specific guidance
  components/      SVG rendering React components
    CLAUDE.md      Component-specific guidance
  App.jsx          Main app component
  main.jsx         Entry point
docs/
  architecture.md  Three-specialist pipeline
  json-schema.md   Claude API response schema
  rdkit-notes.md   WASM loading, SMILES gotchas, memory management
  svg-arrows.md    Bézier math for curved arrows
```

## Key Design Decisions

1. **SVG only** — No `<canvas>`. SVG is accessible, scalable, and DOM-inspectable.
2. **RDKit WASM singleton** — Load once at startup via React context. Never call `initRDKitModule()` twice.
3. **JSON as single source of truth** — The Claude API response JSON drives all rendering. Components don't infer chemistry.
4. **Atom coordinates from mol blocks** — Use `mol.get_molblock()` to extract 2D positions for arrow anchoring, not hardcoded offsets.

## What NOT To Do

- Do NOT use canvas or WebGL for rendering
- Do NOT call `initRDKitModule()` more than once
- Do NOT skip `.delete()` on RDKit WASM objects (causes memory leaks)
- Do NOT put chemistry logic in React components — that belongs in the API response
- Do NOT hardcode atom positions — always derive from RDKit coordinate generation
- Do NOT use inline styles for SVG arrows — use SVG attributes for `stroke`, `fill`, `marker-end`
- Do NOT store API keys in source code — use environment variables (`VITE_ANTHROPIC_API_KEY`)

## Reference Docs

- `docs/architecture.md` — pipeline design and data flow
- `docs/json-schema.md` — exact JSON structure Claude must return
- `docs/rdkit-notes.md` — WASM loading, SMILES parsing, memory management
- `docs/svg-arrows.md` — Bézier control point math, arrowhead markers
