import test from 'node:test';
import assert from 'node:assert/strict';
import { chartTitle, pdfFilename } from './chartExport.js';

test('names charts from the displayed title and artist with safe filenames', () => {
  assert.equal(chartTitle({ title: '  My Song  ', artist: ' Artist ', subtitle: '' }), 'My Song - Artist');
  assert.equal(chartTitle({ title: '', artist: '', subtitle: 'Someone' }), 'Untitled song - Someone');
  assert.equal(pdfFilename({ title: 'A/B: Song?', artist: 'Artist', subtitle: '' }), 'A-B- Song- - Artist.pdf');
  assert.equal(pdfFilename({ title: 'CON', artist: '', subtitle: '' }), '_CON.pdf');
  assert.equal(pdfFilename({ title: '😀'.repeat(100), artist: '', subtitle: '' }), `${'😀'.repeat(60)}.pdf`);
});
