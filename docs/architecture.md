# Architecture: Three-Specialist Flow

## Overview

The app renders organic chemistry reaction mechanism diagrams through a pipeline of three specialists:

```
User Input → [AI Specialist] → [RDKit Specialist] → [SVG Specialist] → Rendered Diagram
```

## 1. AI Specialist (Claude API)

- Receives a natural-language description of a reaction mechanism
- Returns structured JSON describing every step: molecules (as SMILES), electron movements (curved arrows), and annotations
- Enforced via the JSON schema defined in `docs/json-schema.md`
- Runs in `src/api/`

## 2. RDKit Specialist (RDKit.js / WebAssembly)

- Takes SMILES strings from the AI response
- Generates 2D molecular coordinates via RDKit's coordinate generation
- Produces SVG fragments for each molecule
- Runs in `src/components/` as part of the rendering pipeline

## 3. SVG Specialist (React + Custom SVG)

- Composes the final diagram by:
  - Placing RDKit-generated molecule SVGs at computed positions
  - Drawing curved arrows (Bézier paths) for electron flow
  - Adding text labels, charges, and lone pairs
- All rendering is pure SVG inside React components
- Arrow math documented in `docs/svg-arrows.md`

## Data Flow

```
"Add HBr to propene"
    ↓
Claude API → { steps: [{ reactants: ["CC=C"], arrows: [...], products: [...] }] }
    ↓
RDKit.js   → molecule SVG fragments with atom coordinates
    ↓
React SVG  → composed diagram with arrows, labels, layout
```

## Key Constraints

- No canvas rendering — SVG only for accessibility and scalability
- RDKit WASM must be loaded once at app startup (see `docs/rdkit-notes.md`)
- The AI response JSON is the single source of truth for diagram content
