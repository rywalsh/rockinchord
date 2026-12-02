export function chartTitle(song) {
  const title = song.title.trim() || 'Untitled song';
  const artist = (song.artist || song.subtitle).trim();
  return artist ? `${title} - ${artist}` : title;
}

export function pdfFilename(song) {
  const name = Array.from(chartTitle(song).replace(/[<>:"/\\|?*\x00-\x1f]/g, '-').trim())
    .slice(0, 60).join('').replace(/[. ]+$/, '') || 'Untitled song';
  return `${/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(name) ? `_${name}` : name}.pdf`;
}
