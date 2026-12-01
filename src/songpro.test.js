import test from 'node:test';
import assert from 'node:assert/strict';
import { convertSource, parseLine, parseSong, SAMPLE, splitLyricNotes } from './songpro.js';
import { transposeSong } from './transpose.js';

test('parses SongPro attributes, section headings and bar-and-chord lines', () => {
  const song = parseSong('@title=O Come O Come Emmanuel\r\n@key=Bbm\r\n\r\n# Intro\r\n\r\n| [Bbm] | [Ebm] [Fm] |\r\n| [Bbm] | [Ebm] [Fm] [Gb] |\r\n\r\n# Verse 1\r\n[Bbm]O come O come [Ab]Emman[Ebm]u[Bbm]el', 'songpro');
  assert.equal(song.title, 'O Come O Come Emmanuel');
  assert.equal(song.key, 'Bbm');
  assert.deepEqual(song.sections.map(section => section.name), ['Intro', 'Verse 1']);
  const line = song.sections[0].lines[0];
  assert.equal(line.type, 'chord-grid');
  assert.deepEqual(line.parts, [{ chord: '', text: '| ' }, { chord: 'Bbm', text: ' | ' }, { chord: 'Ebm', text: ' ' }, { chord: 'Fm', text: ' |' }]);
  assert.deepEqual(song.sections[1].lines[0].parts.map(part => part.chord), ['Bbm', 'Ab', 'Ebm', 'Bbm']);
  const transposed = transposeSong(song, { steps: 2, target: null });
  assert.deepEqual(transposed.song.sections[0].lines[0].parts.map(part => part.chord), ['', 'Cm', 'Fm', 'Gm']);
});

test('format selection distinguishes SongPro headings from ChordPro comments', () => {
  const source = '# Intro\n[C]Play\n# Verse 1\n[G]Sing';
  assert.deepEqual(parseSong(source, 'songpro').sections.map(section => section.name), ['Intro', 'Verse 1']);
  const chordpro = parseSong(source, 'chordpro');
  assert.deepEqual(chordpro.sections.map(section => section.name), ['Song']);
  assert.equal(chordpro.sections[0].lines.length, 2);
  assert.deepEqual(parseSong('@unknown=value\n@title missing equals', 'songpro').warnings, ['@unknown', 'invalid attribute: @title missing equals']);
});

test('converts SongPro metadata and sections to ChordPro and back without changing the chart', () => {
  const source = '@title=O Come O Come Emmanuel\n@key=Bbm\n\n# Intro\n\n| [Bbm] | [Ebm] [Fm] |\n\n# Verse 1\n[Bbm]O come [Ab]Emman[Ebm]u[Bbm]el';
  const chordpro = convertSource(source, 'songpro', 'chordpro').source;
  assert.match(chordpro, /^\{title: O Come O Come Emmanuel\}\n\{key: Bbm\}/);
  assert.match(chordpro, /\{start_of_section: Intro\}/);
  assert.match(chordpro, /\{end_of_section\}\n\{start_of_section: Verse 1\}/);
  assert.deepEqual(parseSong(chordpro, 'chordpro'), parseSong(source, 'songpro'));
  const songpro = convertSource(chordpro, 'chordpro', 'songpro').source;
  assert.match(songpro, /@title=O Come O Come Emmanuel/);
  assert.match(songpro, /# Verse 1/);
  assert.deepEqual(parseSong(songpro, 'songpro'), parseSong(source, 'songpro'));
});

test('converts ChordPro comments and metadata while preserving section boundaries and advanced directives', () => {
  const source = '# source comment\n{t: Example}\n{meta: key Dm}\n{sov: Verse 1}\n[Dm]Sing\n{eov}\nOutside\n{soc}\n[G]Chorus\n{eoc}\n{chorus}\n{sot}\n# tab text\n@ tab text\n{eot}\n{define: Dm base-fret 1}';
  const songpro = convertSource(source, 'chordpro', 'songpro').source;
  assert.match(songpro, /^\/\/ source comment\n@title=Example\n@key=Dm\n# Verse 1/);
  assert.match(songpro, /\{end_of_section\}\nOutside/);
  assert.match(songpro, /\{soc\}[\s\S]*\{chorus\}/);
  assert.match(songpro, /\{sot\}\n# tab text\n@ tab text\n\{eot\}/);
  assert.deepEqual(parseSong(songpro, 'songpro'), parseSong(source, 'chordpro'));
  const chordpro = convertSource(songpro, 'songpro', 'chordpro').source;
  assert.match(chordpro, /^# source comment/);
  assert.deepEqual(parseSong(chordpro, 'chordpro'), parseSong(source, 'chordpro'));
});

test('conversion rejects ambiguous lines without replacing the source', () => {
  assert.match(convertSource('@title missing equals', 'songpro', 'chordpro').error, /Line 1/);
  assert.match(convertSource('{title: Example}\n@lyric', 'chordpro', 'songpro').error, /Line 2/);
  assert.match(convertSource('// lyric', 'chordpro', 'songpro').error, /Line 1/);
  assert.match(convertSource('{sot}\n{soc}\n# comment\n[C]Sing\n{eoc}', 'chordpro', 'songpro').error, /cannot be converted safely/);
  assert.equal(convertSource('anything', 'songpro', 'songpro').source, 'anything');
});

test('preserves unknown attributes, line endings, and mixed section boundaries', () => {
  const source = '@title=Example\r\n@capo=3\r\n{soc}\r\n[C]Sing\r\n# Outro\r\n[G]End';
  const chordpro = convertSource(source, 'songpro', 'chordpro').source;
  assert.match(chordpro, /\{meta: capo: 3\}/);
  assert.match(chordpro, /\{eoc\}\r\n\{start_of_section: Outro\}/);
  assert.doesNotMatch(chordpro, /(?<!\r)\n/);
  const songpro = convertSource(chordpro, 'chordpro', 'songpro').source;
  assert.match(songpro, /@capo=3/);
  assert.deepEqual(parseSong(songpro, 'songpro').sections, parseSong(source, 'songpro').sections);
});

test('converting the example song preserves its preview in both directions', () => {
  const songpro = convertSource(SAMPLE, 'chordpro', 'songpro').source;
  assert.deepEqual(parseSong(songpro, 'songpro'), parseSong(SAMPLE, 'chordpro'));
  const chordpro = convertSource(songpro, 'songpro', 'chordpro').source;
  assert.deepEqual(parseSong(chordpro, 'chordpro'), parseSong(SAMPLE, 'chordpro'));
});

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
