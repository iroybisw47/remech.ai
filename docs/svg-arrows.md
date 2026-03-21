# SVG Curved Arrows: Bézier Math

## Overview

Curved arrows in mechanism diagrams represent electron flow. They are rendered as SVG `<path>` elements using quadratic or cubic Bézier curves.

## Arrow Types

| Type | Electrons | Arrowhead | Usage |
|------|-----------|-----------|-------|
| `full` | 2 | Solid triangle | Heterolytic bond breaking/forming |
| `half` | 1 | Half (fishhook) | Homolytic / radical mechanisms |

## Coordinate System

All coordinates come from RDKit's 2D layout (in mol block format). These are in Angstrom-scale units and must be transformed to SVG viewport coordinates:

```
svgX = (rdkitX - minX) * scale + padding
svgY = (maxY - rdkitY) * scale + padding   // Y is flipped
```

## Quadratic Bézier (simple curved arrow)

For arrows between two atoms on the same molecule or nearby molecules:

```
M x0,y0 Q cx,cy x1,y1
```

- `(x0, y0)` — start point (source atom position)
- `(x1, y1)` — end point (target atom position)
- `(cx, cy)` — control point

### Control Point Calculation

The control point determines the curve's arc. Place it perpendicular to the midpoint of the start→end line:

```js
function quadControlPoint(x0, y0, x1, y1, curvature = 0.3) {
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  const dx = x1 - x0;
  const dy = y1 - y0;
  // Perpendicular offset
  return {
    cx: mx - dy * curvature,
    cy: my + dx * curvature
  };
}
```

`curvature` controls the arc height. Positive = curve left (relative to arrow direction), negative = curve right.

## Cubic Bézier (complex curved arrow)

For arrows that need asymmetric curves (e.g., wrapping around a ring):

```
M x0,y0 C cx1,cy1 cx2,cy2 x1,y1
```

Two control points allow S-curves and tighter bends.

## Arrowheads

### Full arrowhead (solid triangle)

Define as an SVG `<marker>`:

```svg
<defs>
  <marker id="arrowhead-full" markerWidth="10" markerHeight="7"
          refX="10" refY="3.5" orient="auto">
    <polygon points="0 0, 10 3.5, 0 7" fill="black" />
  </marker>
</defs>
```

### Half arrowhead (fishhook)

```svg
<defs>
  <marker id="arrowhead-half" markerWidth="10" markerHeight="7"
          refX="10" refY="3.5" orient="auto">
    <polyline points="0 0, 10 3.5" fill="none" stroke="black" stroke-width="1.5" />
  </marker>
</defs>
```

## Arrow Placement Rules

1. **Start offset** — Don't start exactly at the atom center. Offset along the atom→control-point direction by the atom's rendered radius (~8–12px) so the arrow starts at the atom's edge.
2. **End offset** — Similarly offset the endpoint so the arrowhead touches (not overlaps) the target atom.
3. **Avoid collisions** — If an arrow path crosses a bond or atom, increase curvature to arc around it.
4. **Consistent direction** — Arrows always flow from electron source to electron sink (nucleophile → electrophile).

## Offset Calculation

```js
function offsetPoint(px, py, towardX, towardY, distance) {
  const dx = towardX - px;
  const dy = towardY - py;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len === 0) return { x: px, y: py };
  return {
    x: px + (dx / len) * distance,
    y: py + (dy / len) * distance
  };
}
```

## React Component Pattern

```jsx
function CurvedArrow({ x0, y0, x1, y1, type = 'full', curvature = 0.3 }) {
  const { cx, cy } = quadControlPoint(x0, y0, x1, y1, curvature);
  const start = offsetPoint(x0, y0, cx, cy, 10);
  const end = offsetPoint(x1, y1, cx, cy, 10);

  return (
    <path
      d={`M ${start.x},${start.y} Q ${cx},${cy} ${end.x},${end.y}`}
      fill="none"
      stroke="black"
      strokeWidth={1.5}
      markerEnd={`url(#arrowhead-${type})`}
    />
  );
}
```
