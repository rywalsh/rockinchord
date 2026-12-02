import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_TYPOGRAPHY, isTypography } from './typography.js';

test('accepts supported typography settings and rejects malformed saved values', () => {
  assert.equal(isTypography(DEFAULT_TYPOGRAPHY), true);
  assert.equal(isTypography({ font: 'Arial', lyricSize: 12, chordSize: 16 }), true);
  for (const settings of [null, {}, { ...DEFAULT_TYPOGRAPHY, font: 'unknown' }, { ...DEFAULT_TYPOGRAPHY, font: 'toString' }, { ...DEFAULT_TYPOGRAPHY, lyricSize: 999 }, { ...DEFAULT_TYPOGRAPHY, chordSize: '12' }]) {
    assert.equal(isTypography(settings), false);
  }
});
