import React, { useState } from 'react';
import { DEFAULT_TYPOGRAPHY, FONTS, SIZES, isTypography } from './typography';

const STORAGE_KEY = 'rockinchord-typography-v1';

function readTypography() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { settings: DEFAULT_TYPOGRAPHY, message: '', blocked: false };
    const settings = JSON.parse(raw);
    if (!isTypography(settings)) throw new Error('Invalid typography settings');
    return { settings, message: '', blocked: false };
  } catch {
    return { settings: DEFAULT_TYPOGRAPHY, message: 'Could not load saved typography settings. Changes will not be saved.', blocked: true };
  }
}

export function useTypography() {
  const [data, setData] = useState(readTypography);

  function update(field, value) {
    const settings = { ...data.settings, [field]: value };
    if (data.blocked) {
      setData({ ...data, settings });
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setData({ settings, message: '', blocked: false });
    } catch {
      setData({ settings, message: 'Could not save typography settings on this device.', blocked: false });
    }
  }

  return { ...data, update };
}

export default function TypographyControls({ typography }) {
  const { settings, update, message } = typography;
  return <div className="typography-controls">
    <div className="typography-heading"><strong>Chart typography</strong><span>Preview & PDF</span></div>
    <div className="typography-actions">
      <label>Font
        <select value={settings.font} onChange={(event) => update('font', event.target.value)}>
          {Object.keys(FONTS).map((font) => <option key={font} value={font}>{font}</option>)}
        </select>
      </label>
      <label>Lyrics
        <select value={settings.lyricSize} onChange={(event) => update('lyricSize', Number(event.target.value))}>
          {SIZES.map((size) => <option key={size} value={size}>{size} pt{size === DEFAULT_TYPOGRAPHY.lyricSize ? ' (default)' : ''}</option>)}
        </select>
      </label>
      <label>Chords
        <select value={settings.chordSize} onChange={(event) => update('chordSize', Number(event.target.value))}>
          {SIZES.map((size) => <option key={size} value={size}>{size} pt{size === DEFAULT_TYPOGRAPHY.chordSize ? ' (default)' : ''}</option>)}
        </select>
      </label>
    </div>
    {message && <p className="typography-message" role="status">{message}</p>}
  </div>;
}
