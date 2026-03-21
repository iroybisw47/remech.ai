# CLAUDE.md — src/api/

## Purpose

This directory contains the Claude API integration for converting natural-language reaction descriptions into structured JSON.

## API Call Structure

```js
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true
});
```

Note: `dangerouslyAllowBrowser: true` is required for client-side usage. For production, proxy through a backend.

## JSON Schema Enforcement

- The system prompt must instruct Claude to return JSON matching `docs/json-schema.md`
- Use `response_format: { type: "json_object" }` or parse the response as JSON
- Always validate the response before passing to the rendering pipeline:
  - Every `molecule_id` in arrows must reference an existing molecule
  - Every `atom_index` must be valid for the given SMILES
  - SMILES must be parseable by RDKit

## Error Handling

- Network failures: show user-facing error, don't retry silently
- Invalid JSON: display the raw response for debugging
- Invalid SMILES in response: highlight which molecule failed RDKit parsing

## Rules

- Never hardcode the API key — always read from `import.meta.env.VITE_ANTHROPIC_API_KEY`
- Keep API calls in this directory, not in components
- Export a single function like `analyzeReaction(description)` that returns the parsed JSON
