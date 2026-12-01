import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSong } from './songpro.js';
import { displayedKey, parseKey, transposeSong, transpositionSteps } from './transpose.js';

test('transposes roots, suffixes, slash basses, and key without changing the source song', () => {
  const song = parseSong('{key: E}\n[E]One [A2]two [C#m7]three [E/G#]four [F#sus4/C#]five');
  const result = transposeSong(song, { steps: 1, target: null });
  assert.equal(result.song.key, 'F');
  assert.deepEqual(result.song.sections[0].lines[0].parts.map(part => part.chord), ['F', 'Bb2', 'Dm7', 'F/A', 'Gsus4/D']);
  assert.deepEqual(song.sections[0].lines[0].parts.map(part => part.chord), ['E', 'A2', 'C#m7', 'E/G#', 'F#sus4/C#']);
  assert.deepEqual(result.unrecognized, []);
});

test('selects enharmonic and minor target keys, including downward intervals', () => {
  const song = parseSong('{key: A minor}\n[Am]one [G/B]two');
  const selection = { steps: 0, target: 'Bb' };
  assert.equal(transpositionSteps(song.key, selection), 1);
  const result = transposeSong(song, selection);
  assert.equal(result.song.key, 'Bb minor');
  assert.deepEqual(result.song.sections[0].lines[0].parts.map(part => part.chord), ['Bbm', 'Ab/C']);
  assert.equal(transpositionSteps('E', { steps: 0, target: 'D' }), -2);
  assert.equal(displayedKey('E', { steps: -1, target: null }), 'Eb');
  assert.equal(parseKey('F♯m').root, 'F#');
});

test('preserves original spelling at zero and reports unsupported chord symbols', () => {
  const song = parseSong('{key: C#}\n[C#]one [N.C.]two [Bridge]three');
  assert.equal(transposeSong(song, { steps: 12, target: null }).song, song);
  const result = transposeSong(song, { steps: 0, target: 'Db' });
  assert.equal(result.song.key, 'Db');
  assert.deepEqual(result.song.sections[0].lines[0].parts.map(part => part.chord), ['Db', 'N.C.', 'Bridge']);
  assert.deepEqual(result.unrecognized, ['Bridge']);
});

test('transposes without a valid key and does not display misleading key metadata', () => {
  const song = parseSong('{key: unknown}\n[Bbmaj7/D]words');
  const result = transposeSong(song, { steps: -2, target: null });
  assert.equal(result.song.key, '');
  assert.equal(result.song.sections[0].lines[0].parts[0].chord, 'G#maj7/C');
  assert.equal(displayedKey('unknown', { steps: 1, target: null }), null);
});
