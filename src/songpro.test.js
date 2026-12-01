import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLine, parseSong, SAMPLE, splitLyricNotes } from './songpro.js';

test('parses metadata, named sections, comments, and chord placement', () => {
  const song = parseSong('{title: A song}\r\n{artist: Someone}\r\n{key: D}\r\n{tempo: 112}\r\n{time: 4/4}\r\n{start_of_verse: Verse 1}\r\n{comment: Softly}\r\n[D]Hello [A]world\r\n{end_of_verse}');
  assert.equal(song.title, 'A song');
  assert.equal(song.artist, 'Someone');
  assert.equal(song.key, 'D');
  assert.equal(song.tempo, '112');
  assert.equal(song.time, '4/4');
  assert.deepEqual(song.sections, [{ name: 'Verse 1', lines: [
    { type: 'comment', text: 'Softly' },
    { type: 'lyric', parts: [{ chord: 'D', text: 'Hello ' }, { chord: 'A', text: 'world' }] },
  ] }]);
});

test('handles shorthand, text outside sections, and chord-only lines', () => {
  const song = parseSong('Intro\n{soc}\n[Am][G]\n{eoc}\nOutro');
  assert.deepEqual(song.sections.map(section => section.name), ['Song', 'Chorus', 'Song']);
  assert.deepEqual(song.sections[1].lines[0].parts, [{ chord: 'Am', text: '' }, { chord: 'G', text: '' }]);
  assert.deepEqual(parseLine('No chords here'), [{ chord: '', text: 'No chords here' }]);
});

test('default song preserves its sections, metadata, and chord progression', () => {
  const song = parseSong(SAMPLE);
  assert.equal(song.title, 'Rockin’ Chord (.com)');
  assert.equal(song.key, 'E');
  assert.equal(song.tempo, '132');
  assert.deepEqual(song.sections.map(section => section.name), [
    'Intro', 'Verse 1', 'Pre-Chorus', 'Chorus', 'Verse 2', 'Pre-Chorus',
    'Chorus', 'Guitar Solo', 'Bridge', 'Guitar Breakdown / Final Chorus', 'Outro',
  ]);
  assert.deepEqual(song.sections[0].lines[2].parts.map(part => part.chord), ['E', 'A2', 'C#m7', 'B']);
  assert.equal(song.sections[8].lines[3].parts[0].chord, 'E/G#');
  assert.equal(song.sections.at(-1).lines.at(-1).parts[0].text, '(Final big power chord, let ring with feedback)');
});

test('imports ChordPro metadata, chorus recall, tab and reports unsupported directives', () => {
  const song = parseSong('{title: Example}\n{meta: artist Someone}\n{meta: key: Dm}\n{soc}\n[Dm]Sing\n{eoc}\n{chorus}\n{sot}\ne|-[3]-|\n\n{eot}\n{sog}\n| Dm | G |\n{eog}\n{define: Dm base-fret 1}');
  assert.equal(song.artist, 'Someone');
  assert.equal(song.key, 'Dm');
  assert.deepEqual(song.sections.map(section => section.name), ['Chorus', 'Chorus', 'Tab', 'Grid']);
  assert.deepEqual(song.sections[1].lines, song.sections[0].lines);
  assert.deepEqual(song.sections[2].lines, [{ type: 'tab', text: 'e|-[3]-|' }, { type: 'tab', text: '' }]);
  assert.deepEqual(song.sections[3].lines, [{ type: 'grid', text: '| Dm | G |' }]);
  assert.deepEqual(song.warnings, ['define']);
});

test('styles balanced parenthetical notes without changing lyric or chord boundaries', () => {
  const parts = parseLine('[C]Sing (soft [G]and slow) now (again)');
  const annotated = splitLyricNotes(parts);
  assert.deepEqual(annotated[0].fragments, [{ note: false, text: 'Sing ' }, { note: true, text: '(soft ' }]);
  assert.deepEqual(annotated[1].fragments, [{ note: true, text: 'and slow)' }, { note: false, text: ' now ' }, { note: true, text: '(again)' }]);
  assert.deepEqual(splitLyricNotes(parseLine('[C]Unclosed (note'))[0].fragments, [{ note: false, text: 'Unclosed (note' }]);
});
