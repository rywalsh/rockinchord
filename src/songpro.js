export const SAMPLE = `{title: Rockin’ Chord (.com)}
{key: E}
{tempo: 132}

{start_of_section: Intro}
{comment: Upbeat driving modern rock / arena worship anthem}
{comment: x2 - big driving drums and crunchy rhythm guitar}
[E]    [A2]    [C#m7]    [B]
{end_of_section}

{start_of_verse: Verse 1}
[E]Saturday night and the coffee’s cold
[A2]Formatting charts that are ten years old
[C#m7]Every free site breaks the line
[B]Puts the G-sharp right on the wrong old line
[E]Copy and paste into Word again
[A2]Fighting the margins till half past ten
[C#m7]Just wanna lead the band tomorrow at nine
[B]Without losing my patience or losing my mind
{end_of_verse}

{start_of_section: Pre-Chorus}
[F#m7]So I look at the pro tools, click "Upgrade Now"
[A2]Twenty bucks a month just to show me how
[C#m7]To transpose a bridge without crashing the page?
[B]Man, this subscription model’s filling me with rage!
{end_of_section}

{start_of_chorus}
[E]It’s a total rip-off, paywall greed
[B]Charging a fortune for a basic need
[C#m7]Broken PDFs and clunky UI
[A2]Paying every month just to wonder why
[E]No more bloatware, no more fees
[B]I’m taking back the chart and I’m taking back the keys
[C#m7]Tired of the garbage that the big sites peddle
[A2]Time to turn the coding up to heavy metal!
{end_of_chorus}

{start_of_verse: Verse 2}
[E]Opened up the terminal, cracked my knuckles tight
[A2]Fired up the AI in the middle of the night
[C#m7]No computer science, just pure frustration
[B]Vibe-coding out of sheer desperation
[E]"Make the lyrics snap, make the capo smart"
[A2]"Give me Nashville numbers right inside the chart"
[C#m7]Two hours later, yeah, the engine purrs
[B]Cleaner and faster than any of theirs
{end_of_verse}

{start_of_section: Pre-Chorus}
[F#m7]No bloated tiers, no "Enterprise Plan"
[A2]Just instant charts for my whole band
[C#m7]Zero dollars down, yeah, I set it free
[B]Built by a guitar nerd for world to say "whee!"!
{end_of_section}

{start_of_chorus}
[E]Goodbye rip-offs, paywall greed
[B]Built the exact tool that we actually need
[C#m7]Crisp PDFs and a slick UI
[A2]Never gonna pay another dime to try
[E]No more bloatware, no more fees
[B]We took back the charts and we took back the keys
[C#m7]Better than the rest and it’s free to the core
[A2]Open up your browser, yeah, we’re settling the score!
{end_of_chorus}

{start_of_section: Guitar Solo}
{comment: x2 - soaring delay-heavy lead guitar over a half-time groove}
[C#m7]    [A2]    [E]    [B]
{end_of_section}

{start_of_bridge}
[A2]Raise your hands if you hate bad spacing!
[B](Raise 'em up, raise 'em up!)
[C#m7]Raise your voice if your margins are breaking!
[E/G#](No more, no more!)
[A2]One click transpose, yeah, it hits the spot
[F#m7]Rocks so hard that I only had one shot
[B]To name this beast... (drums build up) ...let’s give it all we got!
{end_of_bridge}

{start_of_section: Guitar Breakdown / Final Chorus}
[E](Acappella + Bass) It’s Rockin’ Chord dot com, baby, let it ring!
[B](Full band crashes in) Every song leader’s gonna wanna sing!
[C#m7]Free forevermore, yeah, it’s built to shred
[A2]Putting all the overpriced apps to bed
[E]No more bloatware, no more fees
[B]Transpose the bridge in a couple of keys
[C#m7]Better than the rest, yeah, we won the war
[A2]Log your issues in GitHub and let's explore!
{end_of_section}

{start_of_section: Outro}
[E]Rockin’ Chord dot com! (Yeah, it’s free!)
[A2]Rockin’ Chord dot com! (Transpose in E!)
[C#m7]No subscriptions, no paywall fraud
[B]Just killer charts for the glory of God!
[E](Final big power chord, let ring with feedback)
{end_of_section}`;

const starts = {
  start_of_verse: 'Verse', sov: 'Verse',
  start_of_chorus: 'Chorus', soc: 'Chorus',
  start_of_bridge: 'Bridge', sob: 'Bridge',
  start_of_section: 'Section',
  start_of_tab: 'Tab', sot: 'Tab',
  start_of_grid: 'Grid', sog: 'Grid',
};
const ends = new Set(['end_of_verse', 'eov', 'end_of_chorus', 'eoc', 'end_of_bridge', 'eob', 'end_of_section', 'end_of_tab', 'eot', 'end_of_grid', 'eog']);
const sectionEnds = {
  start_of_verse: 'end_of_verse', sov: 'eov',
  start_of_chorus: 'end_of_chorus', soc: 'eoc',
  start_of_bridge: 'end_of_bridge', sob: 'eob',
  start_of_section: 'end_of_section',
  start_of_tab: 'end_of_tab', sot: 'eot',
  start_of_grid: 'end_of_grid', sog: 'eog',
};
const metadata = { title: 'title', t: 'title', subtitle: 'subtitle', st: 'subtitle', artist: 'artist', key: 'key', tempo: 'tempo', time: 'time', 'time_signature': 'time' };

export function convertSource(source, from, to) {
  if (from === to) return { source };
  const lines = source.split(/\r\n|\r|\n/);
  const newline = source.match(/\r\n|\r|\n/)?.[0] || '\n';
  const output = [];
  const hasChorusRecall = lines.some((line) => /^\s*\{\s*chorus\s*\}\s*$/i.test(line));
  let notation = false;
  let convertedSection = false;
  let openDirectiveEnd = null;

  for (const [index, raw] of lines.entries()) {
    const directive = raw.trim().match(/^\{\s*([^}:]+)\s*(?::\s*(.*?))?\s*\}$/);
    const key = directive?.[1].trim().toLowerCase();
    const value = (directive?.[2] || '').trim();
    const isStart = key && Object.hasOwn(starts, key);
    const isEnd = key && ends.has(key);

    if (notation) {
      output.push(raw);
      if (isEnd) {
        notation = false;
        openDirectiveEnd = null;
      }
      continue;
    }

    if (to === 'chordpro') {
      if (isStart || isEnd) {
        if (convertedSection && isStart) output.push('{end_of_section}');
        convertedSection = false;
        openDirectiveEnd = isStart ? sectionEnds[key] : null;
        if (key === 'start_of_tab' || key === 'sot' || key === 'start_of_grid' || key === 'sog') notation = true;
        output.push(raw);
        continue;
      }
      const trimmed = raw.trim();
      if (trimmed.startsWith('//')) {
        output.push(raw.replace('//', '#'));
      } else if (trimmed.startsWith('@')) {
        const attribute = trimmed.match(/^@([a-z][\w-]*)\s*=\s*(.*)$/i);
        if (!attribute) return { error: `Line ${index + 1} has an invalid SongPro attribute. Fix it before converting.` };
        const field = attribute[1].toLowerCase();
        const target = Object.hasOwn(metadata, field) ? metadata[field] : null;
        output.push(target ? `{${target}: ${attribute[2].trim()}}` : `{meta: ${field}: ${attribute[2].trim()}}`);
      } else if (trimmed.startsWith('#')) {
        const name = trimmed.slice(1).trim();
        if (!name) {
          output.push(raw);
          continue;
        }
        if (convertedSection) output.push('{end_of_section}');
        else if (openDirectiveEnd) output.push(`{${openDirectiveEnd}}`);
        output.push(`{start_of_section: ${name}}`);
        convertedSection = true;
        openDirectiveEnd = null;
      } else output.push(raw);
    } else {
      if (isStart) {
        const isNotation = key === 'start_of_tab' || key === 'sot' || key === 'start_of_grid' || key === 'sog';
        const preserveChorus = hasChorusRecall && (key === 'start_of_chorus' || key === 'soc');
        convertedSection = !isNotation && !preserveChorus;
        notation = isNotation;
        output.push(convertedSection ? `# ${value || starts[key]}` : raw);
      } else if (isEnd) {
        output.push(convertedSection ? '{end_of_section}' : raw);
        convertedSection = false;
      } else if (key && Object.hasOwn(metadata, key)) {
        output.push(`@${metadata[key]}=${value}`);
      } else if (key === 'meta') {
        const entry = value.match(/^([^:\s]+)(?::\s*|\s+)(.*)$/);
        const field = entry?.[1].toLowerCase();
        const attribute = field && /^[a-z][\w-]*$/.test(field) ? (Object.hasOwn(metadata, field) ? metadata[field] : field) : null;
        output.push(attribute ? `@${attribute}=${entry[2].trim()}` : raw);
      } else if (raw.trim().startsWith('#')) {
        output.push(raw.replace('#', '//'));
      } else if (raw.trim().startsWith('@') || raw.trim().startsWith('//')) {
        return { error: `Line ${index + 1} would be mistaken for a SongPro attribute or comment. Edit it before converting.` };
      } else output.push(raw);
    }
  }
  if (to === 'chordpro' && convertedSection) output.push('{end_of_section}');
  const converted = output.join(newline);
  const { warnings: originalWarnings, ...originalSong } = parseSong(source, from);
  const { warnings: convertedWarnings, ...convertedSong } = parseSong(converted, to);
  if (JSON.stringify(originalSong) !== JSON.stringify(convertedSong)) {
    return { error: 'This source contains a structure that cannot be converted safely.' };
  }
  return { source: converted };
}

export function parseSong(source, format = 'chordpro') {
  const song = { title: '', artist: '', subtitle: '', key: '', tempo: '', time: '', sections: [], warnings: [] };
  let section = null;
  let lastChorus = null;
  const warnings = new Set();
  const ensureSection = () => {
    if (!section) {
      section = { name: 'Song', lines: [] };
      song.sections.push(section);
    }
    return section;
  };
  for (const raw of source.replace(/\r\n?/g, '\n').split('\n')) {
    const directive = raw.trim().match(/^\{\s*([^}:]+)\s*(?::\s*(.*?))?\s*\}$/);
    if (directive) {
      const key = directive[1].trim().toLowerCase();
      const value = (directive[2] || '').trim();
      if (Object.hasOwn(metadata, key)) song[metadata[key]] = value;
      else if (key === 'meta') {
        const entry = value.match(/^([^:\s]+)(?::\s*|\s+)(.*)$/);
        const field = entry?.[1].toLowerCase();
        if (field && Object.hasOwn(metadata, field)) song[metadata[field]] = entry[2].trim();
        else warnings.add(`meta: ${field || value}`);
      }
      else if (Object.hasOwn(starts, key)) {
        section = { name: value || starts[key], lines: [] };
        if (key === 'start_of_tab' || key === 'sot') section.notation = 'tab';
        if (key === 'start_of_grid' || key === 'sog') section.notation = 'grid';
        song.sections.push(section);
        if (key === 'start_of_chorus' || key === 'soc') lastChorus = section;
      } else if (ends.has(key)) section = null;
      else if (key === 'chorus') {
        if (lastChorus) song.sections.push({ ...lastChorus, lines: [...lastChorus.lines] });
        else warnings.add('chorus (no previous chorus)');
        section = null;
      } else if (key === 'comment' || key === 'c' || key === 'comment_italic' || key === 'ci' || key === 'comment_box' || key === 'cb') {
        ensureSection().lines.push({ type: 'comment', text: value });
      } else warnings.add(key);
      continue;
    }
    if (section?.notation) {
      section.lines.push({ type: section.notation, text: raw });
      continue;
    }
    const trimmed = raw.trim();
    if (format === 'songpro') {
      if (trimmed.startsWith('//')) continue;
      const attribute = trimmed.match(/^@([a-z][\w-]*)\s*=\s*(.*)$/i);
      if (attribute) {
        const key = attribute[1].toLowerCase();
        if (Object.hasOwn(metadata, key)) song[metadata[key]] = attribute[2].trim();
        else warnings.add(`@${attribute[1]}`);
        continue;
      }
      if (trimmed.startsWith('@')) {
        warnings.add(`invalid attribute: ${trimmed}`);
        continue;
      }
      if (trimmed.startsWith('#')) {
        const name = trimmed.slice(1).trim();
        if (name) {
          section = { name, lines: [] };
          song.sections.push(section);
        }
        continue;
      }
    } else if (trimmed.startsWith('#')) continue;
    if (trimmed) {
      const parts = parseLine(raw);
      const chordGrid = raw.includes('|') &&
        parts.some((part) => part.chord) && parts.every((part) => /^[\s|:]*$/.test(part.text));
      ensureSection().lines.push({ type: chordGrid ? 'chord-grid' : 'lyric', parts });
    }
    else if (section && section.lines.length && section.lines.at(-1).type !== 'space') section.lines.push({ type: 'space' });
  }
  song.warnings = [...warnings];
  return song;
}

export function parseLine(line) {
  const parts = [];
  const regex = /\[([^\]]*)\]/g;
  let match;
  let position = 0;
  let chord = '';
  while ((match = regex.exec(line))) {
    if (match.index > position || chord) parts.push({ chord, text: line.slice(position, match.index) });
    chord = match[1];
    position = regex.lastIndex;
  }
  if (position < line.length || chord || !parts.length) parts.push({ chord, text: line.slice(position) });
  return parts;
}

export function splitLyricNotes(parts) {
  const text = parts.map((part) => part.text).join('');
  const ranges = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '(') {
      if (depth === 0) start = i;
      depth++;
    } else if (text[i] === ')' && depth > 0) {
      depth--;
      if (depth === 0) ranges.push([start, i]);
    }
  }
  let offset = 0;
  return parts.map((part) => {
    const fragments = [];
    for (let i = 0; i < part.text.length; i++) {
      const note = ranges.some(([first, last]) => offset + i >= first && offset + i <= last);
      const previous = fragments.at(-1);
      if (previous?.note === note) previous.text += part.text[i];
      else fragments.push({ note, text: part.text[i] });
    }
    offset += part.text.length;
    return { ...part, fragments };
  });
}
