# RDKit.js Notes

## WebAssembly Loading

RDKit.js ships as a WASM module via `@rdkit/rdkit`.

### Initialization

```js
import initRDKitModule from '@rdkit/rdkit/dist/RDKit_minimal.js';

// Must be called once at app startup. Returns a promise.
const RDKitModule = await initRDKitModule();
```

**Critical quirks:**
- The WASM file is ~8 MB. Load it once in a top-level context (e.g., React context provider) and share the module instance.
- Do NOT call `initRDKitModule()` more than once — it re-downloads and re-compiles the WASM each time.
- Loading can take 1–3 seconds. Show a loading indicator while it initializes.

### Vite Configuration

Vite needs to serve the WASM file. Add to `vite.config.js`:

```js
optimizeDeps: {
  exclude: ['@rdkit/rdkit']
}
```

The WASM file must be accessible at runtime. Copy it to `public/` or configure `assetsInclude`.

## SMILES Gotchas

### Parsing

```js
const mol = RDKitModule.get_mol(smiles);
if (!mol) {
  // Invalid SMILES — handle gracefully
}
// IMPORTANT: call mol.delete() when done to free WASM memory
```

### Common SMILES Issues from AI Output

1. **Implicit vs explicit hydrogens** — RDKit may not render `[H]` atoms unless explicitly requested
2. **Aromatic vs Kekulé** — `c1ccccc1` (aromatic) vs `C1=CC=CC=C1` (Kekulé). RDKit handles both but coordinates differ slightly.
3. **Charged atoms** — Use bracket notation: `[NH4+]`, `[O-]`, `[CH+]`
4. **Stereochemistry** — `@`/`@@` notation is supported but 2D depiction may not show wedge/dash bonds by default

### 2D Coordinate Generation

```js
const mol = RDKitModule.get_mol(smiles);
const svg = mol.get_svg(); // Returns SVG string with default styling
mol.delete();
```

For custom rendering (to get atom positions for arrow placement):

```js
const mol = RDKitModule.get_mol(smiles);
const molBlock = mol.get_molblock(); // V2000 MOL block with 2D coords
// Parse molBlock to extract atom x,y positions
mol.delete();
```

### Atom Indexing

- SMILES atom indices (used in the JSON schema `atom_index` field) correspond to the order atoms appear in the SMILES string, skipping hydrogens unless bracketed
- Use `mol.get_substruct_match(smartsQuery)` to verify atom indices if needed

## Memory Management

RDKit WASM objects are NOT garbage-collected by JavaScript. Always call `.delete()` on:
- Molecules (`get_mol`)
- Reactions (`get_rxn`)
- Any other RDKit object

Failing to delete causes WASM memory leaks that accumulate across renders.
