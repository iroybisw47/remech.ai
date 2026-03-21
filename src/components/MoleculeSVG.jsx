import { useMemo } from 'react';
import { useRDKit } from './RDKitProvider';

// Base lone pair counts per element. Adjusted at runtime based on bond count.
// Formula: lone_pairs = (valence_electrons - bonding_electrons) / 2
// But we simplify: for common cases, LP = base - num_bonds
// O: 4 slots (2 bonds + 2 LP normally). With 1 bond → 3 LP. With 2 bonds → 2 LP.
// N: 4 slots (3 bonds + 1 LP normally). With 1 bond → 3 LP. With 2 bonds → 2 LP. With 3 bonds → 1 LP.
function getLonePairCount(symbol, numBonds) {
  switch (symbol) {
    case 'O':  return Math.max(0, 4 - numBonds); // 2 bonds→2, 1 bond→3
    case 'N':  return Math.max(0, 4 - numBonds); // 3 bonds→1, 2 bonds→2, 1 bond→3
    case 'S':  return Math.max(0, 4 - numBonds);
    case 'F':  return 3;
    case 'Cl': return 3;
    case 'Br': return 3;
    case 'I':  return 3;
    default:   return 0;
  }
}

function parseMolBlock(molBlock) {
  const lines = molBlock.split('\n');
  const numAtoms = parseInt(lines[3].substring(0, 3));
  const numBonds = parseInt(lines[3].substring(3, 6));
  const atoms = [];
  for (let i = 0; i < numAtoms; i++) {
    const line = lines[4 + i];
    atoms.push({
      index: i,
      x: parseFloat(line.substring(0, 10)),
      y: parseFloat(line.substring(10, 20)),
      symbol: line.substring(31, 34).trim(),
    });
  }
  const bonds = [];
  for (let i = 0; i < numBonds; i++) {
    const line = lines[4 + numAtoms + i];
    bonds.push([parseInt(line.substring(0, 3)) - 1, parseInt(line.substring(3, 6)) - 1]);
  }
  return { atoms, bonds };
}

function parseAtomLabelsFromSVG(svg) {
  const atomBounds = {};
  const pathRegex = /<path\s+class='atom-(\d+)'\s+d='([^']+)'/g;
  let match;
  while ((match = pathRegex.exec(svg)) !== null) {
    const idx = parseInt(match[1]);
    const d = match[2];
    const nums = d.match(/[-+]?\d*\.?\d+/g);
    if (!nums) continue;
    if (!atomBounds[idx]) {
      atomBounds[idx] = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    }
    for (let i = 0; i < nums.length - 1; i += 2) {
      const x = parseFloat(nums[i]);
      const y = parseFloat(nums[i + 1]);
      atomBounds[idx].minX = Math.min(atomBounds[idx].minX, x);
      atomBounds[idx].minY = Math.min(atomBounds[idx].minY, y);
      atomBounds[idx].maxX = Math.max(atomBounds[idx].maxX, x);
      atomBounds[idx].maxY = Math.max(atomBounds[idx].maxY, y);
    }
  }
  return atomBounds;
}

function parseBondLinesFromSVG(svg) {
  const bondRegex = /<path\s+class='bond-\d+\s+atom-(\d+)\s+atom-(\d+)'\s+d='M\s+([\d.]+),([\d.]+)\s+L\s+([\d.]+),([\d.]+)'/g;
  const bonds = [];
  let match;
  while ((match = bondRegex.exec(svg)) !== null) {
    bonds.push({
      atom1: parseInt(match[1]),
      atom2: parseInt(match[2]),
      x1: parseFloat(match[3]),
      y1: parseFloat(match[4]),
      x2: parseFloat(match[5]),
      y2: parseFloat(match[6]),
    });
  }
  return bonds;
}

function buildLonePairDots(atomBounds, svgBonds, molAtoms, molBonds) {
  const dots = [];

  // Count bonds per atom
  const bondCounts = {};
  for (const [a, b] of molBonds) {
    bondCounts[a] = (bondCounts[a] || 0) + 1;
    bondCounts[b] = (bondCounts[b] || 0) + 1;
  }

  for (const molAtom of molAtoms) {
    const numBonds = bondCounts[molAtom.index] || 0;
    const pairs = getLonePairCount(molAtom.symbol, numBonds);
    if (!pairs) continue;

    const bounds = atomBounds[molAtom.index];
    if (!bounds) continue;

    const cx = (bounds.minX + bounds.maxX) / 2;
    const cy = (bounds.minY + bounds.maxY) / 2;
    const halfW = (bounds.maxX - bounds.minX) / 2;
    const halfH = (bounds.maxY - bounds.minY) / 2;

    // Find bond directions from SVG bond lines
    const neighborAngles = [];
    for (const bond of svgBonds) {
      let toX, toY;
      if (bond.atom1 === molAtom.index) {
        toX = bond.x2; toY = bond.y2;
      } else if (bond.atom2 === molAtom.index) {
        toX = bond.x1; toY = bond.y1;
      } else {
        continue;
      }
      neighborAngles.push(Math.atan2(toY - cy, toX - cx));
    }

    const cardinals = [
      { angle: -Math.PI / 2, label: 'above', dx: 0, dy: -(halfH + 8) },
      { angle: 0,            label: 'right', dx: halfW + 8, dy: 0 },
      { angle: Math.PI / 2,  label: 'below', dx: 0, dy: halfH + 8 },
      { angle: Math.PI,      label: 'left',  dx: -(halfW + 8), dy: 0 },
    ];

    const scored = cardinals.map(dir => {
      let minDist = Infinity;
      for (const bondAngle of neighborAngles) {
        let diff = Math.abs(dir.angle - bondAngle);
        if (diff > Math.PI) diff = 2 * Math.PI - diff;
        minDist = Math.min(minDist, diff);
      }
      return { ...dir, score: minDist };
    });

    scored.sort((a, b) => b.score - a.score);
    const chosen = scored.slice(0, pairs);

    const dotSpacing = 3;
    for (const dir of chosen) {
      const px = cx + dir.dx;
      const py = cy + dir.dy;

      let perpX, perpY;
      if (dir.dx === 0) {
        perpX = dotSpacing;
        perpY = 0;
      } else {
        perpX = 0;
        perpY = dotSpacing;
      }

      dots.push(
        `<circle cx="${px - perpX}" cy="${py - perpY}" r="1.5" fill="#000"/>`,
        `<circle cx="${px + perpX}" cy="${py + perpY}" r="1.5" fill="#000"/>`
      );
    }
  }

  return dots.join('');
}

function addHeteroH(mol, rdkit) {
  // Add explicit H only on O, N, S — not on C
  const molBlockAllH = mol.add_hs();
  const { atoms: allAtoms, bonds: allBonds } = parseMolBlock(molBlockAllH);

  const keepHOn = new Set(['O', 'N', 'S']);
  const removeIndices = new Set();

  for (const [a, b] of allBonds) {
    if (allAtoms[a].symbol === 'H' && !keepHOn.has(allAtoms[b].symbol)) removeIndices.add(a);
    if (allAtoms[b].symbol === 'H' && !keepHOn.has(allAtoms[a].symbol)) removeIndices.add(b);
  }

  if (removeIndices.size === 0) {
    return rdkit.get_mol(molBlockAllH);
  }

  const keptAtoms = allAtoms.filter(a => !removeIndices.has(a.index));
  const oldToNew = {};
  keptAtoms.forEach((a, i) => { oldToNew[a.index] = i; });

  const keptBonds = allBonds
    .filter(([a, b]) => !removeIndices.has(a) && !removeIndices.has(b));

  const lines = molBlockAllH.split('\n');
  const header = lines.slice(0, 3).join('\n');
  const countsLine = `${String(keptAtoms.length).padStart(3)}${String(keptBonds.length).padStart(3)}  0  0  0  0  0  0  0  0999 V2000`;

  const atomLines = keptAtoms.map(a => lines[4 + a.index]);

  const bondLines = keptBonds.map(([a, b]) => {
    const origIdx = allBonds.findIndex(([oa, ob]) => oa === a && ob === b);
    const origLine = lines[4 + allAtoms.length + origIdx];
    const newA = oldToNew[a] + 1;
    const newB = oldToNew[b] + 1;
    return `${String(newA).padStart(3)}${String(newB).padStart(3)}${origLine.substring(6)}`;
  });

  // Rebuild M lines with remapped atom indices
  const propLines = [];
  for (let i = 4 + allAtoms.length + allBonds.length; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('M  END')) {
      propLines.push(line);
      break;
    }
    if (line.startsWith('M  CHG') || line.startsWith('M  RAD') || line.startsWith('M  ISO')) {
      // These lines have format: M  CHG  n  idx1 val1  idx2 val2 ...
      // Remap atom indices
      const parts = line.split(/\s+/);
      const type = parts[1]; // CHG, RAD, etc
      const count = parseInt(parts[2]);
      const entries = [];
      for (let j = 0; j < count; j++) {
        const oldIdx = parseInt(parts[3 + j * 2]) - 1;
        const val = parts[4 + j * 2];
        if (oldIdx in oldToNew) {
          entries.push(`${String(oldToNew[oldIdx] + 1).padStart(4)}${val.padStart(4)}`);
        }
      }
      if (entries.length > 0) {
        propLines.push(`M  ${type}${String(entries.length).padStart(3)}${entries.join('')}`);
      }
    }
  }
  if (!propLines.some(l => l.startsWith('M  END'))) {
    propLines.push('M  END');
  }

  const newMolBlock = [header, countsLine, ...atomLines, ...bondLines, ...propLines].join('\n');
  return rdkit.get_mol(newMolBlock);
}

function forceBlack(svg) {
  let bgPreserved = false;
  return svg.replace(/(fill|stroke)([:=]\s*['"]?)#[0-9A-Fa-f]{6}/g, (match, prop, sep) => {
    if (!bgPreserved && prop === 'fill' && /#[Ff]{6}/.test(match)) {
      bgPreserved = true;
      return match;
    }
    return `${prop}${sep}#000000`;
  });
}

export function MoleculeSVG({ smiles, width = 300, height = 200, showLonePairs = true, explicitH = true, rotate = 0 }) {
  const { rdkit, loading, error } = useRDKit();

  const result = useMemo(() => {
    if (!rdkit || !smiles) return null;

    let mol = rdkit.get_mol(smiles);
    if (!mol) return null;

    if (explicitH) {
      const newMol = addHeteroH(mol, rdkit);
      mol.delete();
      mol = newMol;
      if (!mol) return null;
    }

    try {
      let svg = mol.get_svg_with_highlights(JSON.stringify({
        width,
        height,
        fixedBondLength: 40,
        ...(rotate !== 0 && { rotate }),
      }));

      const molBlock = mol.get_molblock();
      const { atoms: molAtoms, bonds: molBonds } = parseMolBlock(molBlock);

      svg = forceBlack(svg);

      if (showLonePairs) {
        const atomBounds = parseAtomLabelsFromSVG(svg);
        const svgBonds = parseBondLinesFromSVG(svg);
        const lonePairSvg = buildLonePairDots(atomBounds, svgBonds, molAtoms, molBonds);
        svg = svg.replace('</svg>', lonePairSvg + '</svg>');
      }

      return svg;
    } finally {
      mol.delete();
    }
  }, [rdkit, smiles, width, height, showLonePairs, explicitH, rotate]);

  if (loading) return <div className="molecule-loading">Loading RDKit...</div>;
  if (error) return <div className="molecule-error">RDKit failed to load: {error.message}</div>;
  if (!result) return <div className="molecule-error">Invalid SMILES: {smiles}</div>;

  return (
    <div
      className="molecule-svg"
      dangerouslySetInnerHTML={{ __html: result }}
    />
  );
}
