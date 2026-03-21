// Temporary: paste this into browser console after RDKit loads
// Or we can add it to App.jsx temporarily
export function debugSVG(rdkit) {
  const mol = rdkit.get_mol('[OH-]');
  const svg = mol.get_svg_with_highlights(JSON.stringify({ width: 300, height: 200, fixedBondLength: 40 }));
  mol.delete();
  console.log(svg);
  return svg;
}
