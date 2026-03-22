import { useMemo } from 'react';
import { useRDKit } from './RDKitProvider';

export function MoleculeSVG({ smiles, width = 300, height = 200 }) {
  const { rdkit, loading, error } = useRDKit();

  const svg = useMemo(() => {
    if (!rdkit || !smiles) return null;

    const mol = rdkit.get_mol(smiles);
    if (!mol) return null;

    try {
      return mol.get_svg_with_highlights(JSON.stringify({ width, height }));
    } finally {
      mol.delete();
    }
  }, [rdkit, smiles, width, height]);

  if (loading) return <div>Loading RDKit...</div>;
  if (error) return <div>RDKit failed to load: {error.message}</div>;
  if (!svg) return <div>Invalid SMILES: {smiles}</div>;

  return <div dangerouslySetInnerHTML={{ __html: svg }} />;
}
