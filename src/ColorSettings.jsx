import React, { useEffect, useId, useRef, useState } from 'react';
import { Palette, Trash2 } from 'lucide-react';
import { PRESETS, isHexColor, isScheme, sectionColors, sectionKey } from './colorSchemes';

const STORAGE_KEY = 'chartwell-color-schemes-v1';

function readColors() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { working: PRESETS[0], saved: [], error: '', blocked: false };
    const data = JSON.parse(raw);
    if (!isScheme(data.working) || !Array.isArray(data.saved) || !data.saved.every(isScheme)) throw new Error('Invalid color scheme data');
    return { ...data, error: '', blocked: false };
  } catch {
    return { working: PRESETS[0], saved: [], error: 'Could not load saved color schemes. Changes will not be saved.', blocked: true };
  }
}

export function useColorSchemes(sections) {
  const [data, setData] = useState(readColors);
  const [selected, setSelected] = useState(() => data.working === PRESETS[0] ? 'preset:0' : 'custom');
  const [message, setMessage] = useState(data.error);
  const names = [...new Map(sections.map(({ name }) => [sectionKey(name), name])).values()];

  function persist(working, saved, requireStorage = false) {
    if (data.blocked) {
      if (!requireStorage) setData((current) => ({ ...current, working, saved }));
      setMessage(data.error);
      return false;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ working, saved }));
      setData((current) => ({ ...current, working, saved }));
      setMessage('');
      return true;
    } catch {
      if (!requireStorage) setData((current) => ({ ...current, working, saved }));
      setMessage('Could not save color schemes on this device.');
      return false;
    }
  }

  function selectScheme(value) {
    const [kind, index] = value.split(':');
    const scheme = kind === 'preset' ? PRESETS[Number(index)] : data.saved[Number(index)];
    if (!scheme) return;
    persist(scheme, data.saved);
    setSelected(value);
  }

  function setSectionColor(name, index, field, value) {
    const colors = sectionColors(data.working, name, index);
    const working = {
      ...data.working,
      colors: { ...data.working.colors, [sectionKey(name)]: { ...colors, [field]: value.toUpperCase() } },
    };
    persist(working, data.saved);
    setSelected('custom');
  }

  function saveScheme(name) {
    const trimmed = name.trim();
    if (!trimmed) {
      setMessage('Enter a name for your color scheme.');
      return false;
    }
    if ([...PRESETS, ...data.saved].some((scheme) => scheme.name.toLowerCase() === trimmed.toLowerCase())) {
      setMessage('A color scheme with that name already exists. Choose another name.');
      return false;
    }
    const colors = { ...data.working.colors };
    names.forEach((sectionName, index) => {
      colors[sectionKey(sectionName)] = sectionColors(data.working, sectionName, index);
    });
    const working = { ...data.working, name: trimmed, colors };
    const saved = [...data.saved, working];
    if (!persist(working, saved, true)) return false;
    setSelected(`saved:${saved.length - 1}`);
    setMessage('Color scheme saved on this device.');
    return true;
  }

  function deleteScheme() {
    if (!selected.startsWith('saved:')) return;
    const index = Number(selected.split(':')[1]);
    if (!window.confirm(`Delete the saved color scheme "${data.saved[index].name}"?`)) return;
    const saved = data.saved.filter((_, position) => position !== index);
    if (persist(data.working, saved, true)) {
      setSelected('custom');
      setMessage('Color scheme deleted. Your current colors are unchanged.');
    }
  }

  return { scheme: data.working, saved: data.saved, names, selected, message, selectScheme, setSectionColor, saveScheme, deleteScheme };
}

function ColorInput({ label, value, onChange, onValidityChange }) {
  const [text, setText] = useState(value);
  const [invalid, setInvalid] = useState(false);
  const validityRef = useRef(onValidityChange);
  validityRef.current = onValidityChange;

  useEffect(() => {
    setText(value);
    setInvalid(false);
    validityRef.current(true);
  }, [value]);

  function changeText(next) {
    setText(next);
    const valid = isHexColor(next);
    setInvalid(!valid);
    onValidityChange(valid);
    if (valid) onChange(next);
  }

  return <label className="color-input">
    <span>{label}</span>
    <span className="color-input-fields">
      <input type="color" aria-label={`${label} color picker`} value={value} onChange={(event) => onChange(event.target.value)} />
      <input type="text" aria-label={`${label} hex`} value={text} maxLength={7} spellCheck="false" aria-invalid={invalid} onChange={(event) => changeText(event.target.value)} />
    </span>
    {invalid && <span className="color-error">Use a six-digit hex color, like #7B2CBF.</span>}
  </label>;
}

export default function ColorSettings({ colors, open, onToggle }) {
  const [name, setName] = useState('');
  const [invalidColors, setInvalidColors] = useState(new Set());
  const [revision, setRevision] = useState(0);
  const id = useId();
  const hasInvalidColors = colors.names.some((sectionName) => ['accent', 'fill'].some((field) => invalidColors.has(`${sectionKey(sectionName)}:${field}`)));

  function setColorValidity(sectionName, field, valid) {
    const key = `${sectionKey(sectionName)}:${field}`;
    setInvalidColors((current) => {
      if (current.has(key) === !valid) return current;
      const next = new Set(current);
      if (valid) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  return <>
    <div className="color-settings-bar">
      <div><Palette size={16} /><span><strong>Sheet colors</strong><small>Customize sections & schemes</small></span></div>
      <button className="button button-outline" aria-expanded={open} aria-controls={`${id}-settings`} onClick={() => { if (open) setInvalidColors(new Set()); onToggle(); }}>{open ? 'Close colors' : 'Edit colors'}</button>
    </div>
    {open && <div id={`${id}-settings`} className="color-settings">
      <div className="scheme-select-row">
        <label htmlFor={`${id}-scheme`}>Color scheme</label>
        <select id={`${id}-scheme`} value={colors.selected} onChange={(event) => { setInvalidColors(new Set()); setRevision((value) => value + 1); colors.selectScheme(event.target.value); }}>
          <option value="custom" disabled>Custom colors</option>
          <optgroup label="Preset schemes">{PRESETS.map((scheme, index) => <option value={`preset:${index}`} key={scheme.name}>{scheme.name}</option>)}</optgroup>
          {colors.saved.length > 0 && <optgroup label="Saved on this device">{colors.saved.map((scheme, index) => <option value={`saved:${index}`} key={scheme.name}>{scheme.name}</option>)}</optgroup>}
        </select>
        {colors.selected.startsWith('saved:') && <button className="delete-scheme" onClick={colors.deleteScheme} aria-label="Delete selected color scheme"><Trash2 size={16}/></button>}
      </div>
      <div className="palette-swatches" aria-label="Scheme palette">
        {colors.scheme.palette.map((color) => <span className="palette-swatch" key={`${color.label}-${color.hex}`} title={color.label}><span style={{ backgroundColor: color.hex }} />{color.hex}</span>)}
      </div>
      <p className="color-hint">Choose an accent and fill for each section. Sections with the same name share colors.</p>
      <div className="section-color-list">
        {colors.names.map((sectionName, index) => {
          const current = sectionColors(colors.scheme, sectionName, index);
          return <div className="section-color-row" key={sectionKey(sectionName)}>
            <strong>{sectionName}</strong>
            <ColorInput key={`accent-${revision}`} label={`${sectionName} accent`} value={current.accent} onChange={(value) => colors.setSectionColor(sectionName, index, 'accent', value)} onValidityChange={(valid) => setColorValidity(sectionName, 'accent', valid)} />
            <ColorInput key={`fill-${revision}`} label={`${sectionName} fill`} value={current.fill} onChange={(value) => colors.setSectionColor(sectionName, index, 'fill', value)} onValidityChange={(valid) => setColorValidity(sectionName, 'fill', valid)} />
          </div>;
        })}
        {colors.names.length === 0 && <p className="color-hint">Add a section to your source to customize its colors.</p>}
      </div>
      <form className="save-scheme-row" onSubmit={(event) => { event.preventDefault(); if (!hasInvalidColors && colors.saveScheme(name)) setName(''); }}>
        <label htmlFor={`${id}-name`}>Save as a new scheme</label>
        <div><input id={`${id}-name`} type="text" maxLength={60} placeholder="Scheme name" value={name} onChange={(event) => setName(event.target.value)} /><button className="button button-primary" type="submit" disabled={hasInvalidColors}>Save scheme</button></div>
      </form>
      <p className="color-hint">Saved schemes stay in this browser on this device.</p>
    </div>}
    {colors.message && <div className="scheme-message" role="status">{colors.message}</div>}
  </>;
}
