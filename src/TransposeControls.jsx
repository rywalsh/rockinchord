import React from 'react';
import { KEY_ROOTS, displayedKey, parseKey, transpositionSteps } from './transpose';

export default function TransposeControls({ song, selection, setSelection, unrecognized }) {
  const sourceKey = parseKey(song.key);
  const shownKey = displayedKey(song.key, selection);
  const shownRoot = shownKey ? parseKey(shownKey).root : '';
  const steps = transpositionSteps(song.key, selection);
  const changed = steps % 12 !== 0 || (selection.target && sourceKey && selection.target !== sourceKey.root);
  const extraKey = shownRoot && !KEY_ROOTS.includes(shownRoot);

  function step(amount) {
    setSelection((current) => ({ steps: transpositionSteps(song.key, current) + amount, target: null }));
  }

  return <div className="transpose-controls">
    <div className="transpose-heading"><strong>Transpose</strong><span>Preview & PDF only</span></div>
    <div className="transpose-actions">
      <div className="transpose-steps" aria-label="Transpose by half steps">
        <button type="button" aria-label="Transpose down one half step" onClick={() => step(-1)}>−</button>
        <output aria-live="polite">{steps > 0 ? `+${steps}` : steps} <span>half steps</span></output>
        <button type="button" aria-label="Transpose up one half step" onClick={() => step(1)}>+</button>
      </div>
      <label className="transpose-key">Target key
        <select value={shownRoot} disabled={!sourceKey} onChange={(event) => {
          const target = event.target.value;
          setSelection({ target, steps: transpositionSteps(song.key, { target, steps: 0 }) });
        }}>
          {!sourceKey && <option value="">Add a key</option>}
          {extraKey && <option value={shownRoot}>{shownRoot}</option>}
          {KEY_ROOTS.map((root) => <option value={root} key={root}>{root}{sourceKey?.minor ? ' minor' : ''}</option>)}
        </select>
      </label>
      <button type="button" className="transpose-reset" disabled={!steps && !selection.target} onClick={() => setSelection({ steps: 0, target: null })}>Reset</button>
    </div>
    {!sourceKey && <p className="transpose-note">{song.key ? 'The source key is not recognized. Add a major or minor key to select a target key.' : 'Add a {key: ...} directive to select a target key.'}{song.key && steps % 12 !== 0 ? ' The unrecognized key is omitted from the transposed sheet.' : ''}</p>}
    {unrecognized.length > 0 && <p className="transpose-warning" role="status">Not transposed: {unrecognized.join(', ')}. Check these chord symbols before printing.</p>}
    {changed && song.sections.some((section) => section.lines.some((line) => line.type === 'tab' || line.type === 'grid')) && <p className="transpose-warning" role="status">Tablature and grids remain in the original key.</p>}
  </div>;
}
