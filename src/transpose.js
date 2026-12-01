const NOTE_VALUES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const MAJOR_KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const MINOR_KEYS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];

export const KEY_ROOTS = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'];

function pitch(note) {
  const letter = note[0].toUpperCase();
  const accidental = note.slice(1).replace('♯', '#').replace('♭', 'b');
  return (NOTE_VALUES[letter] + (accidental === '#' ? 1 : accidental === 'b' ? -1 : 0) + 12) % 12;
}

export function parseKey(key) {
  const match = key.trim().match(/^([A-Ga-g])([#b♯♭]?)(\s*(?:minor|major|min|maj|m)?)$/i);
  if (!match) return null;
  const root = match[1].toUpperCase() + match[2].replace('♯', '#').replace('♭', 'b').replace('B', 'b');
  const quality = match[3];
  return { root, quality, minor: /^(m|min|minor)$/i.test(quality.trim()), pitch: pitch(root) };
}

function flatKey(root, minor) {
  if (root.includes('b')) return true;
  if (root.includes('#')) return false;
  return (minor ? ['D', 'G', 'C', 'F'] : ['F']).includes(root);
}

function noteAt(value, flats) {
  return (flats ? FLATS : SHARPS)[((value % 12) + 12) % 12];
}

export function transpositionSteps(key, selection) {
  const parsed = parseKey(key);
  if (!parsed || !selection.target) return selection.steps;
  const delta = (pitch(selection.target) - parsed.pitch + 12) % 12;
  return delta > 6 ? delta - 12 : delta;
}

export function displayedKey(key, selection) {
  const parsed = parseKey(key);
  if (!parsed) return null;
  const steps = transpositionSteps(key, selection);
  if (selection.target) return selection.target + parsed.quality;
  if (steps % 12 === 0) return parsed.root + parsed.quality;
  const roots = parsed.minor ? MINOR_KEYS : MAJOR_KEYS;
  const root = roots[((parsed.pitch + steps) % 12 + 12) % 12];
  return root + parsed.quality;
}

function transposeChord(chord, steps, flats) {
  if (!chord || /^(?:N\.?C\.?|%|-)$/.test(chord.trim())) return { value: chord, recognized: true };
  const match = chord.match(/^(\s*)([A-G])([#b♯♭]?)(.*?)(?:\/([A-G])([#b♯♭]?))?(\s*)$/);
  if (!match || !/^(?:(?:maj|min|dim|aug|sus|add|omit|no|alt|dom|m|M|o|Δ|ø|°)|[0-9#b♯♭()+,/\-])*$/i.test(match[4])) {
    return { value: chord, recognized: false };
  }
  const root = noteAt(pitch(match[2] + match[3]) + steps, flats);
  const bass = match[5] ? `/${noteAt(pitch(match[5] + match[6]) + steps, flats)}` : '';
  return { value: match[1] + root + match[4] + bass + match[7], recognized: true };
}

export function transposeSong(song, selection) {
  const steps = transpositionSteps(song.key, selection);
  const key = parseKey(song.key);
  const targetKey = displayedKey(song.key, selection);
  const target = targetKey ? parseKey(targetKey) : null;
  const respell = selection.target && key && selection.target !== key.root;
  if (steps % 12 === 0 && !respell) return { song, unrecognized: [] };
  const flats = target ? flatKey(target.root, target.minor) : false;
  const unrecognized = new Set();
  const sections = song.sections.map((section) => ({
    ...section,
    lines: section.lines.map((line) => line.type !== 'lyric' && line.type !== 'chord-grid' ? line : ({
      ...line,
      parts: line.parts.map((part) => {
        const result = transposeChord(part.chord, steps, flats);
        if (!result.recognized) unrecognized.add(part.chord);
        return { ...part, chord: result.value };
      }),
    })),
  }));
  return { song: { ...song, key: targetKey || '', sections }, unrecognized: [...unrecognized] };
}
