import test from 'node:test';
import assert from 'node:assert/strict';
import { PRESETS, isScheme, readableInk, sectionColors, sectionStyle } from './colorSchemes.js';

test('presets retain all supplied colors and assign colors to sections', () => {
  const expected = {
    'Desert Mirage': ['F4EDE4', 'E0C9A6', 'D49A55', 'C2593F', '8F3B27', '8A947B', '634235', '2F3E4E'],
    'Evergreen Canopy': ['E8EFEA', 'B8C9BE', '789983', '4B7058', '27543E', '133627', '4A3728', '0B1D16'],
    "Retro '70s Orange": ['F8F1E1', 'F4B43A', 'EB7A28', 'D1491D', '9E2F1B', '6D7C3B', '367578', '3D251E'],
    'Coastal Seafoam': ['F5F7F6', 'DFD3C3', 'A6D5C9', '6BB3AD', '3B858C', '6C7F87', '1E4B5B', '112A36'],
    'Cyberpunk Neon': ['090A14', '191836', '6E1CE8', '1E6BFF', '00F0FF', 'B8FF2C', 'FF1E8E', 'FF5E5B'],
    'Autumn Harvest': ['F3EAE0', 'E6B34B', 'D96B27', 'B53D1D', '7D1E28', '5E6B36', '4D2E22', '261C1A'],
  };
  for (const [name, hexes] of Object.entries(expected)) {
    assert.deepEqual(PRESETS.find((scheme) => scheme.name === name).palette.map((color) => color.hex), hexes.map((hex) => `#${hex}`));
  }
  const cyber = PRESETS.find((scheme) => scheme.name === 'Cyberpunk Neon');
  assert.deepEqual(sectionColors(cyber, 'Verse 1', 0), { accent: '#191836', fill: '#090A14' });
  assert.deepEqual(sectionColors({ ...cyber, colors: { 'verse 1': { accent: '#FF1E8E', fill: '#FFFFFF' } } }, 'VERSE 1', 0), { accent: '#FF1E8E', fill: '#FFFFFF' });
});

test('contrasting ink remains legible for dark and light fills and badges', () => {
  assert.equal(readableInk('#090A14'), '#FFFFFF');
  assert.equal(readableInk('#F4EDE4'), '#000000');
  const style = sectionStyle({ accent: '#FF9E00', fill: '#090A14' });
  assert.equal(style['--section-ink'], '#FFFFFF');
  assert.equal(style['--badge-ink'], '#000000');
  assert.equal(style['--section-heading'], '#10002B');
  assert.notEqual(sectionStyle({ accent: '#FF9E00', fill: '#FFFFFF' })['--section-note'], '#FF9E00');
  assert.equal(sectionStyle({ accent: '#7B2CBF', fill: '#FFFFFF' })['--section-note'], '#7B2CBF');
});

test('rejects malformed saved schemes', () => {
  assert.ok(isScheme(PRESETS[0]));
  assert.ok(!isScheme({ name: 'Broken', palette: [{ label: 'x', hex: '#123' }], colors: {} }));
});
