const palette = (name, entries) => ({
  name,
  palette: entries.map(([label, hex]) => ({ label, hex })),
  colors: {},
});

export const PRESETS = [
  palette('Revive', [
    ['White', '#FFFFFF'], ['Royal Violet', '#7B2CBF'], ['Indigo Ink', '#3C096C'],
    ['Amber Glow', '#FF9E00'], ['Dark Amethyst', '#10002B'], ['Alice Blue', '#EBF2FA'],
  ]),
  palette('Desert Mirage', [
    ['Sunbleached Bone', '#F4EDE4'], ['Dune Sand', '#E0C9A6'], ['Golden Ochre', '#D49A55'],
    ['Baked Terracotta', '#C2593F'], ['Canyon Rust', '#8F3B27'], ['Dry Sagebrush', '#8A947B'],
    ['Mesa Clay', '#634235'], ['Twilight Indigo', '#2F3E4E'],
  ]),
  palette('Evergreen Canopy', [
    ['Morning Mist', '#E8EFEA'], ['Lichen Frost', '#B8C9BE'], ['Fern Frond', '#789983'],
    ['Forest Moss', '#4B7058'], ['Spruce Needle', '#27543E'], ['Deep Evergreen', '#133627'],
    ['Cedar Bark', '#4A3728'], ['Midnight Pine', '#0B1D16'],
  ]),
  palette("Retro '70s Orange", [
    ['Vanilla Cream', '#F8F1E1'], ['Marigold Pop', '#F4B43A'], ['Tangerine Zest', '#EB7A28'],
    ['Retro Burnt Orange', '#D1491D'], ['Rustic Brick', '#9E2F1B'], ['Avocado Groove', '#6D7C3B'],
    ['Teal Vinyl', '#367578'], ['Espresso Bean', '#3D251E'],
  ]),
  palette('Coastal Seafoam', [
    ['Sea Salt', '#F5F7F6'], ['Warm Driftwood', '#DFD3C3'], ['Soft Seafoam', '#A6D5C9'],
    ['Tidepool Aqua', '#6BB3AD'], ['Harbor Teal', '#3B858C'], ['Weathered Slate', '#6C7F87'],
    ['Deep Atlantic', '#1E4B5B'], ['Abyssal Navy', '#112A36'],
  ]),
  palette('Cyberpunk Neon', [
    ['Void Black', '#090A14'], ['Shadow Indigo', '#191836'], ['Ultraviolet Pulse', '#6E1CE8'],
    ['Electric Blue', '#1E6BFF'], ['Cyber Cyan', '#00F0FF'], ['Acid Lime', '#B8FF2C'],
    ['Hot Magenta', '#FF1E8E'], ['Laser Coral', '#FF5E5B'],
  ]),
  palette('Autumn Harvest', [
    ['Oatmeal Linen', '#F3EAE0'], ['Golden Wheat', '#E6B34B'], ['Spiced Pumpkin', '#D96B27'],
    ['Maple Leaf', '#B53D1D'], ['Mulled Cranberry', '#7D1E28'], ['Orchard Olive', '#5E6B36'],
    ['Chestnut Wood', '#4D2E22'], ['Charcoal Clove', '#261C1A'],
  ]),
];

export const sectionKey = (name) => name.trim().toLowerCase();
export const isHexColor = (value) => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);

export function sectionColors(scheme, name, index) {
  const key = sectionKey(name);
  if (Object.hasOwn(scheme.colors, key)) return scheme.colors[key];
  if (scheme.name === 'Revive') {
    const accent = key.includes('chorus') ? '#3C096C' : key.includes('bridge') ? '#B56E00' : '#7B2CBF';
    return { accent, fill: '#FFFFFF' };
  }
  return {
    accent: scheme.palette[1 + (index % (scheme.palette.length - 1))].hex,
    fill: scheme.palette[0].hex,
  };
}

function luminance(hex) {
  const channels = [1, 3, 5].map((offset) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

export function readableInk(background) {
  return luminance(background) > 0.179 ? '#000000' : '#FFFFFF';
}

function readableAccent(accent, background) {
  const target = readableInk(background) === '#000000' ? 0 : 255;
  const channels = [1, 3, 5].map((offset) => parseInt(accent.slice(offset, offset + 2), 16));
  const backgroundLuminance = luminance(background);
  for (let step = 0; step <= 10; step++) {
    const color = `#${channels.map((channel) => Math.round(channel + (target - channel) * step / 10).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    const foregroundLuminance = luminance(color);
    const ratio = (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) / (Math.min(foregroundLuminance, backgroundLuminance) + 0.05);
    if (ratio >= 4.5) return color;
  }
  return readableInk(background);
}

export function sectionStyle({ accent, fill }) {
  return {
    '--section-accent': accent,
    '--section-fill': fill,
    '--section-ink': readableInk(fill),
    '--badge-ink': readableInk(accent),
    '--section-heading': luminance(accent) <= 0.183 ? accent : '#10002B',
    '--section-note': readableAccent(accent, fill),
  };
}

export function isScheme(value) {
  return value && typeof value.name === 'string' && value.name.trim()
    && Array.isArray(value.palette) && value.palette.length >= 2
    && value.palette.every((item) => item && typeof item.label === 'string' && isHexColor(item.hex))
    && value.colors && typeof value.colors === 'object' && !Array.isArray(value.colors)
    && Object.values(value.colors).every((item) => item && isHexColor(item.accent) && isHexColor(item.fill));
}
