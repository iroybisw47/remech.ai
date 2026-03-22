import { useState } from 'react';
import { MoleculeSVG } from './components/MoleculeSVG';
import './App.css';

function App() {
  const [smiles, setSmiles] = useState('CBr');

  const examples = [
    { label: 'Methyl bromide', smiles: 'CBr' },
    { label: 'Hydroxide', smiles: '[OH-]' },
    { label: 'Ethanol', smiles: 'CCO' },
    { label: 'Benzene', smiles: 'c1ccccc1' },
    { label: 'Acetic acid', smiles: 'CC(=O)O' },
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
          <button key={ex.smiles} onClick={() => setSmiles(ex.smiles)}>
            {ex.label}
          </button>
        ))}
      </div>

      <div className="molecule-display">
        <MoleculeSVG smiles={smiles} width={400} height={300} />
      </div>
    </div>
  );
}

export default App;
