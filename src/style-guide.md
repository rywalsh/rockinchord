
# RockinChord.com — Brand & Style Guide

## Brand Identity

- **Brand Name:** RockinChord
- **Domain:** rockinchord.com
- **Tagline:** Find your chord. Find your sound.
- **Industry:** Music, guitar, chords and music technology

## Brand Vision

RockinChord is a modern music platform built for musicians.
The brand combines the energy of rock and roll with the
simplicity and usability of modern technology.

The experience should feel authentic, approachable and
purpose-built for musicians of all skill levels.

## Brand Personality

- Bold
- Energetic
- Authentic
- Approachable
- Modern
- Musician-focused
- Slightly rebellious

Avoid overly corporate, generic or gimmicky design elements.

## Color Palette

| Color           | Hex     | Usage                    |
|-----------------|---------|--------------------------|
| Amplifier Black | #151515 | Primary background       |
| Electric Orange | #F45132 | Primary accent and CTA   |
| Vintage Cream   | #F4F0E6 | Primary text             |
| Steel Gray      | #858585 | Secondary text           |
| Pure Black      | #000000 | Deep backgrounds         |
| Electric Red    | #ED2027 | Gradient endpoint        |
| Hot Orange      | #FF8811 | Gradient starting point  |
| Pure White      | #FFFFFF | High-contrast lettering  |

### Brand Gradient

```css
background: linear-gradient(
  135deg,
  #FF8811 0%,
  #F45132 50%,
  #ED2027 100%
);
```

Use gradients selectively for brand accents, logo elements
and featured actions. Avoid excessive gradients throughout
the application.

## Logo

![RockinChord Logo](../RockinChord%20Guitar%20Emblem.png)

### Logo Composition

The primary logo consists of:

- A stylized guitar pick outline.
- A white electric guitar headstock silhouette.
- An angular lightning bolt.
- An orange-to-red gradient.
- Bold, italicized RockinChord lettering.
- A smaller red/orange ".com" suffix.
- A sweeping underline accent.

The guitar pick emblem should also function independently
of the wordmark.

### Required Logo Variations

- Full horizontal logo
- Wordmark without the emblem
- Standalone guitar pick emblem
- Transparent background version
- White monochrome version
- Black monochrome version
- Square application icon
- Simplified favicon

### Logo Usage

- Maintain original proportions.
- Preserve adequate clear space.
- Do not stretch or distort the logo.
- Do not add unnecessary shadows or effects.
- Use high-contrast backgrounds.
- Use the standalone emblem in compact spaces.
- Simplify fine details for small icons.

## Typography

### Primary Display Font

Barlow Condensed — Bold or ExtraBold Italic

Use for:
- Hero headlines
- Marketing headings
- Promotional graphics
- Large display text

### Primary Interface Font

Inter — Regular, Medium and SemiBold

Use for:
- Navigation
- Buttons
- Body copy
- Forms
- Application interfaces

### Chord and Music Notation Font

JetBrains Mono

Use for:
- Chord charts
- Guitar tablature
- Fixed-width musical notation
- Aligned chord and lyric displays

The logo itself should retain its custom lettering rather
than being recreated using standard text.

## Website Design Direction

The website should use a dark-first visual identity inspired
by guitar amplifiers, modern music software and professional
audio equipment.

### Design Principles

- Dark, high-contrast backgrounds
- Orange and red interactive accents
- Clean, spacious layouts
- Bold typography
- Minimal visual clutter
- Subtle borders
- Restrained use of gradients
- Responsive, mobile-first interfaces
- Accessible text and interactive controls

### UI Styling

- Border radius: 6–10px
- Primary buttons: Electric Orange
- Secondary buttons: dark with subtle borders
- Cards: slightly lighter than the page background
- Icons: simple, consistent and recognizable
- Animations: fast, subtle and purposeful

## CSS Design Tokens

```css
:root {
  --brand-black: #151515;
  --brand-orange: #F45132;
  --brand-cream: #F4F0E6;
  --brand-gray: #858585;
  --brand-red: #ED2027;
  --brand-hot-orange: #FF8811;

  --color-background: #151515;
  --color-surface: #202020;
  --color-surface-elevated: #292929;
  --color-border: #363636;

  --color-text: #F4F0E6;
  --color-text-secondary: #858585;
  --color-primary: #F45132;
  --color-primary-hover: #FF633F;

  --gradient-brand: linear-gradient(
    135deg, #FF8811, #F45132, #ED2027
  );

  --font-display: 'Barlow Condensed', sans-serif;
  --font-body: 'Inter', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;

  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;

  --transition-default: 150ms ease;
}
```

## Brand Voice

RockinChord communicates like a fellow musician rather
than a corporate software company.

Keep messaging:
- Direct
- Conversational
- Encouraging
- Confident
- Concise

### Example Marketing Copy

- Find your chord. Find your sound.
- Less searching. More playing.
- Your music. Your way.
- Made for musicians.
- Plug in. Play on.
- Keep the music going.

## Asset Organization

```text
assets/
  brand/
    rockinchord-logo.png
    rockinchord-logo.svg
    rockinchord-logo-white.svg
    rockinchord-logo-black.svg
    rockinchord-wordmark.svg
    rockinchord-icon.svg
    rockinchord-icon-512.png
    favicon.svg
    favicon.ico
```

## Implementation Guidelines

- Use SVG for production logos and brand icons.
- Convert custom logo lettering into vector paths.
- Prefer filled vector shapes over stroke-dependent artwork.
- Use transparent PNGs where SVG is unsupported.
- Centralize design tokens.
- Maintain consistent branding across all pages.
- Avoid hardcoding brand colors in individual components.
- Prioritize usability over decorative elements.

## Brand Status

Version: 1.0 — Initial Concept

The current logo is a raster concept. Production vector
assets and alternate logo variations still need to be created.

The platform's specific features and target audience have
not yet been finalized.
