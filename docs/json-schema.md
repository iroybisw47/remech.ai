# JSON Schema: Claude API Response

## Overview

The Claude API must return JSON matching this exact structure. The schema describes a multi-step reaction mechanism.

## Top-Level Structure

```json
{
  "reaction": {
    "name": "string — human-readable reaction name",
    "steps": [ Step, ... ]
  }
}
```

## Step Object

Each step represents one mechanistic transformation:

```json
{
  "description": "string — what happens in this step",
  "reactants": [Molecule, ...],
  "products": [Molecule, ...],
  "arrows": [Arrow, ...],
  "intermediates": [Molecule, ...]
}
```

## Molecule Object

```json
{
  "id": "string — unique identifier (e.g., 'm1')",
  "smiles": "string — canonical SMILES",
  "label": "string — optional display label",
  "charge": "number — formal charge (0 if neutral)",
  "role": "string — 'nucleophile' | 'electrophile' | 'leaving_group' | 'catalyst' | 'solvent' | 'product'"
}
```

## Arrow Object

Curved arrows represent electron flow:

```json
{
  "id": "string — unique identifier (e.g., 'a1')",
  "type": "string — 'full' (two electrons) | 'half' (one electron, fishhook)",
  "from": {
    "molecule_id": "string — source molecule id",
    "atom_index": "number — 0-based atom index in SMILES",
    "source_type": "string — 'lone_pair' | 'bond' | 'pi_bond'"
  },
  "to": {
    "molecule_id": "string — target molecule id",
    "atom_index": "number — 0-based atom index in SMILES",
    "target_type": "string — 'atom' | 'bond'"
  }
}
```

## Example Response

```json
{
  "reaction": {
    "name": "HBr addition to propene",
    "steps": [
      {
        "description": "Protonation of the double bond (Markovnikov)",
        "reactants": [
          { "id": "m1", "smiles": "CC=C", "label": "propene", "charge": 0, "role": "nucleophile" },
          { "id": "m2", "smiles": "[H]Br", "label": "HBr", "charge": 0, "role": "electrophile" }
        ],
        "products": [
          { "id": "m3", "smiles": "C[CH+]C", "label": "2° carbocation", "charge": 1, "role": "electrophile" },
          { "id": "m4", "smiles": "[Br-]", "label": "bromide", "charge": -1, "role": "nucleophile" }
        ],
        "arrows": [
          {
            "id": "a1",
            "type": "full",
            "from": { "molecule_id": "m1", "atom_index": 1, "source_type": "pi_bond" },
            "to": { "molecule_id": "m2", "atom_index": 0, "target_type": "atom" }
          }
        ],
        "intermediates": []
      }
    ]
  }
}
```

## Validation Rules

1. Every `molecule_id` referenced in an arrow must exist in `reactants`, `products`, or `intermediates`
2. `atom_index` must be valid for the given SMILES string
3. `type: "full"` arrows get a solid arrowhead; `type: "half"` arrows get a half (fishhook) arrowhead
4. SMILES must be parseable by RDKit — test with `RDKitModule.get_mol(smiles)`
