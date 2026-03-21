# CLAUDE.md — src/components/

## Purpose

This directory contains React components that render mechanism diagrams as SVG.

## SVG Rendering Rules

1. **All rendering is `<svg>`** — no `<canvas>`, no images, no HTML overlays inside the diagram
2. **Molecule SVGs come from RDKit** — use `mol.get_svg()` or parse `mol.get_molblock()` for atom positions
3. **Arrows are `<path>` elements** with Bézier curves — see `docs/svg-arrows.md` for the math
4. **Arrowheads use SVG `<marker>` defs** — define `arrowhead-full` and `arrowhead-half` in a shared `<defs>` block
5. **No inline styles on SVG elements** — use SVG attributes (`stroke`, `fill`, `strokeWidth`) or CSS classes

## Component Patterns

### Composition

```
<MechanismDiagram>          ← top-level SVG container
  <defs>                    ← arrowhead markers
  <StepLayout>              ← positions molecules for one step
    <MoleculeSVG />         ← RDKit-generated molecule
    <CurvedArrow />         ← electron flow arrow
    <ChargeLabel />         ← +/- annotations
  </StepLayout>
</MechanismDiagram>
```

### Props Flow

- Components receive data from the JSON schema (see `docs/json-schema.md`)
- Molecule positions are computed from RDKit 2D coordinates, not hardcoded
- Arrow endpoints reference atom positions by `molecule_id` + `atom_index`

## Rules

- Don't put API calls in components — those belong in `src/api/`
- Don't infer chemistry (e.g., don't guess where arrows should go) — trust the JSON
- Always call `.delete()` on RDKit molecule objects after extracting SVG/coordinates
- Keep components focused: one component per visual concern (molecule, arrow, label)
