import { useState } from 'react';
import { MoleculeSVG } from './components/MoleculeSVG';
import './App.css';

function App() {
  const [smiles, setSmiles] = useState('CBr');
  const [rotate, setRotate] = useState(0);

  const examples = [
    { label: 'Methyl bromide', smiles: 'CBr', rotate: 0 },
    { label: 'Hydroxide', smiles: '[OH-]', rotate: 0 },
    { label: 'Ethanol', smiles: 'CCO', rotate: 0 },
    { label: 'Benzene', smiles: 'c1ccccc1', rotate: 0 },
    { label: 'Acetic acid', smiles: 'CC(=O)O', rotate: 90 },
  ];

  return (
    <div className="app">
      <h1>remech ai</h1>
      <p>Reaction mechanism diagram renderer</p>

      <div className="smiles-input">
        <label htmlFor="smiles">SMILES string:</label>
        <input
          id="smiles"
          type="text"
          value={smiles}
          onChange={(e) => setSmiles(e.target.value)}
          placeholder="Enter a SMILES string..."
        />
      </div>

      <div className="examples">
        {examples.map((ex) => (
          <button key={ex.smiles} onClick={() => { setSmiles(ex.smiles); setRotate(ex.rotate); }}>
            {ex.label}
          </button>
        ))}
      </div>

      <div className="molecule-display">
        <MoleculeSVG smiles={smiles} width={400} height={300} rotate={rotate} />
      </div>
    </div>
  );
}

export default App;
