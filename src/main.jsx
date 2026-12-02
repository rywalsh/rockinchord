import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDownToLine, ArrowUpFromLine, BookOpen, Check, ChevronDown, CircleHelp, Code2, FileMusic, FilePlus2, FileText, LayoutTemplate, Printer, Sparkles } from 'lucide-react';
import BrandLogo from './BrandLogo';
import Consent from './Consent';
import ColorSettings, { useColorSchemes } from './ColorSettings';
import TransposeControls from './TransposeControls';
import TypographyControls, { useTypography } from './TypographyControls';
import LegalPage, { SiteFooter } from './LegalPage';
import { sectionColors, sectionKey, sectionStyle } from './colorSchemes';
import { chartTitle } from './chartExport';
import { downloadPdf, PdfLayoutError } from './downloadPdf';
import { convertSource, parseSong, SAMPLE, splitLyricNotes } from './songpro';
import { transposeSong } from './transpose';
import { FONTS } from './typography';
import './styles.css';
import './brand.css';

const STORAGE_KEY = 'chartwell-draft-v1';
const FORMAT_KEY = 'chartwell-source-format-v1';

function readDraft() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? SAMPLE;
  } catch {
    return SAMPLE;
  }
}

function readFormat() {
  try {
    return localStorage.getItem(FORMAT_KEY) === 'songpro' ? 'songpro' : 'chordpro';
  } catch {
    return 'chordpro';
  }
}

function downloadSource(source, title, format) {
  const url = URL.createObjectURL(new Blob([source], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${(title || 'untitled-song').replace(/[^\w -]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'untitled-song'}.${format}`;
  link.click();
  URL.revokeObjectURL(url);
}

function SectionBadge({ name, colors }) {
  const type = name.toLowerCase();
  const color = type.includes('chorus') ? 'chorus' : type.includes('bridge') ? 'bridge' : 'verse';
  return <span className={`section-badge ${color}`} style={sectionStyle(colors)}>{name.charAt(0).toUpperCase() || 'S'}</span>;
}

const Sheet = forwardRef(function Sheet({ song, template, colors, typography }, ref) {
  const sectionColor = (name) => sectionColors(colors.scheme, name, colors.names.findIndex((item) => sectionKey(item) === sectionKey(name)));
  return (
    <article ref={ref} className={`sheet sheet-${template}`} aria-label="Formatted chord sheet" style={{ '--chart-font': FONTS[typography.font], '--lyric-size': `${typography.lyricSize}pt`, '--chord-size': `${typography.chordSize}pt` }}>
      <header className="sheet-header">
        <div>
          <div className="sheet-eyebrow">CHORD CHART <span> / </span> {song.key || 'KEY —'}</div>
          <h1>{song.title || 'Untitled song'}</h1>
          {(song.artist || song.subtitle) && <p>{song.artist || song.subtitle}</p>}
        </div>
        <div className="sheet-meta">
          {song.key && <span><b>KEY</b> {song.key}</span>}
          {song.tempo && <span><b>TEMPO</b> {song.tempo}</span>}
          {song.time && <span><b>TIME</b> {song.time}</span>}
        </div>
      </header>
      {song.sections.length > 0 && <div className="song-map" aria-label="Song structure">
        {song.sections.map((section, index) => <React.Fragment key={index}><SectionBadge name={section.name} colors={sectionColor(section.name)} />{index < song.sections.length - 1 && <span className="map-line" />}</React.Fragment>)}
      </div>}
      <div className="sheet-sections">
        {song.sections.map((section, index) => (
          <section className="song-section" style={sectionStyle(sectionColor(section.name))} key={index}>
            <div className="section-title"><SectionBadge name={section.name} colors={sectionColor(section.name)} /><h2>{section.name}</h2></div>
            <div className="section-content">
              {section.lines.map((line, lineIndex) => {
                if (line.type === 'comment') return <div className="performance-note" key={lineIndex}>{line.text}</div>;
                if (line.type === 'space') return <div className="line-space" key={lineIndex} />;
                if (line.type === 'tab' || line.type === 'grid') return <div className="notation-line" key={lineIndex}>{line.text || '\u00a0'}</div>;
                if (line.type === 'chord-grid') return <div className="chord-grid-line" key={lineIndex}>{line.parts.map((part, partIndex) => <React.Fragment key={partIndex}>{part.chord && <span className="chord">{part.chord}</span>}{part.text}</React.Fragment>)}</div>;
                const chordOnly = line.parts.some((part) => part.chord) && line.parts.every((part) => !part.text.trim());
                return <div className={`lyric-line${chordOnly ? ' chord-only-line' : ''}`} key={lineIndex}>{splitLyricNotes(line.parts).map((part, partIndex) => (
                  <span className="chord-pair" key={partIndex}><span className="chord">{part.chord || '\u00a0'}</span><span className="lyric">{part.fragments.length ? part.fragments.map((fragment, fragmentIndex) => <span className={fragment.note ? 'lyric-note' : undefined} key={fragmentIndex}>{fragment.text}</span>) : '\u00a0'}</span></span>
                ))}</div>;
              })}
            </div>
          </section>
        ))}
      </div>
      {song.sections.length === 0 && <div className="empty-sheet">Your song will appear here as you write.</div>}
      <footer className="sheet-footer"><span>ROCKINCHORD.COM <span>✦</span> CHORD CHARTS</span><span>Made for the music.</span></footer>
    </article>
  );
});

function App() {
  const [source, setSource] = useState(readDraft);
  const [format, setFormat] = useState(readFormat);
  const [conversionError, setConversionError] = useState('');
  const [template, setTemplate] = useState('cards');
  const [mobileView, setMobileView] = useState('editor');
  const [status, setStatus] = useState('Saved on this device');
  const [helpOpen, setHelpOpen] = useState(false);
  const [colorsOpen, setColorsOpen] = useState(false);
  const [transposition, setTransposition] = useState({ steps: 0, target: null });
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const inputRef = useRef(null);
  const lineNumbersRef = useRef(null);
  const sheetRef = useRef(null);
  const titleBeforePrint = useRef(null);
  const song = parseSong(source, format);
  const transposed = transposeSong(song, transposition);
  const colors = useColorSchemes(song.sections);
  const typography = useTypography();
  const lineCount = source.split('\n').length;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, source);
      localStorage.setItem(FORMAT_KEY, format);
      setStatus('Saved on this device');
    } catch {
      setStatus('Could not save on this device');
    }
  }, [source, format]);

  useEffect(() => {
    function restoreTitle() {
      if (titleBeforePrint.current !== null) {
        document.title = titleBeforePrint.current;
        titleBeforePrint.current = null;
      }
    }
    window.addEventListener('afterprint', restoreTitle);
    return () => {
      window.removeEventListener('afterprint', restoreTitle);
      restoreTitle();
    };
  }, []);

  function printSheet() {
    setExportError('');
    if (titleBeforePrint.current === null) titleBeforePrint.current = document.title;
    document.title = chartTitle(song);
    try {
      window.print();
    } catch (error) {
      document.title = titleBeforePrint.current;
      titleBeforePrint.current = null;
      console.error('Could not print chart:', error);
      setExportError('Could not open the print dialog. Please try Download PDF.');
    }
  }

  async function exportPdf() {
    if (exporting || !sheetRef.current) return;
    setExporting(true);
    setExportError('');
    try {
      await downloadPdf(sheetRef.current, song);
    } catch (error) {
      console.error('Could not create PDF:', error);
      setExportError(error instanceof PdfLayoutError ? error.message : 'Could not create the PDF. Please try again or use Print / PDF.');
    } finally {
      setExporting(false);
    }
  }

  async function importFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setSource(await file.text());
      setConversionError('');
      if (/\.songpro$/i.test(file.name)) setFormat('songpro');
      else if (/\.(?:chordpro|chopro|cho|pro)$/i.test(file.name)) setFormat('chordpro');
      setTransposition({ steps: 0, target: null });
    } catch {
      setStatus('Could not read the selected file');
    }
    event.target.value = '';
  }

  function changeFormat(next) {
    if (next === format) return;
    const result = convertSource(source, format, next);
    if (result.error) {
      setConversionError(result.error);
      return;
    }
    setSource(result.source);
    setFormat(next);
    setConversionError('');
  }

  function newSong() {
    if (window.confirm('Start a new chart? Export your current source first if you want to keep it.')) {
      setSource('@title=Untitled song\n@artist=\n@key=\n@tempo=\n@time=\n\n# Verse 1\n[Am]Write your lyrics here');
      setFormat('songpro');
      setConversionError('');
      setTransposition({ steps: 0, target: null });
      setMobileView('editor');
    }
  }

  function loadExample() {
    if (window.confirm('Load the example song? Export your current source first if you want to keep it.')) {
      setSource(SAMPLE);
      setFormat('chordpro');
      setConversionError('');
      setTransposition({ steps: 0, target: null });
      setMobileView('editor');
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><BrandLogo /><BrandLogo compact /></div>
        <div className="sidebar-label">WORKSPACE</div>
        <div className="nav-active"><FileMusic size={17} /> <span>Chart editor</span><span className="nav-dot" /></div>
        <div className="sidebar-spacer" />
        <div className="sidebar-tip"><div className="tip-icon"><Sparkles size={16} /></div><strong>Find your chord.</strong><p>Find your sound. Less formatting, more playing.</p></div>
        <button className="sidebar-help" onClick={() => setHelpOpen(!helpOpen)}><CircleHelp size={17} /> SongPro quick guide</button>
        <div className="sidebar-bottom"><span className="avatar">R</span><div><strong>RockinChord Studio</strong><small>Your creative workspace</small></div></div>
      </aside>

      <div className="workspace">
        <header className="topbar"><div className="mobile-brand"><BrandLogo /></div><div className="breadcrumb"><span>WORKSPACE</span><span className="crumb-slash">/</span><strong>Chart editor</strong></div><div className="topbar-right"><span className={`save-status ${status.startsWith('Could') ? 'error' : ''}`}><Check size={14} /> {status}</span><button className="icon-button help-top" aria-label="SongPro quick guide" onClick={() => setHelpOpen(!helpOpen)}><CircleHelp size={18}/></button></div></header>

        <main className="workspace-content">
          <div className="page-heading"><div><div className="overline"><span /> YOUR CREATIVE WORKSPACE</div><h2>Chord sheet editor<span>.</span></h2><p>From first chord to final page, all in one place.</p></div><div className="header-actions"><button className="button button-outline example-button" aria-label="Load example" onClick={loadExample}><FileMusic size={16} /> Load example</button><button className="button button-outline new-button" aria-label="New chart" onClick={newSong}><FilePlus2 size={16} /> New chart</button></div></div>
          {helpOpen && <div className="help-panel"><div><strong>Song source, at a glance</strong><p>Choose SongPro or ChordPro above the editor. SongPro uses <code>@title=Song name</code> and <code># Verse 1</code>; ChordPro uses <code>{'{title: Song name}'}</code> and <code>{'{start_of_verse}'}</code>. Both use chords before lyrics: <code>[G]Amazing [D]grace</code>. Switching formats converts the source text.</p></div><button onClick={() => setHelpOpen(false)} aria-label="Close guide">×</button></div>}
          <div className="mobile-tabs"><button className={mobileView === 'editor' ? 'selected' : ''} onClick={() => setMobileView('editor')}><Code2 size={16}/> Source</button><button className={mobileView === 'preview' ? 'selected' : ''} onClick={() => setMobileView('preview')}><FileText size={16}/> Preview</button></div>
          <div className="editor-grid">
            <section className={`editor-panel ${mobileView !== 'editor' ? 'mobile-hidden' : ''}`}>
              <div className="panel-heading"><div className="panel-title"><span className="panel-icon source-icon"><Code2 size={17}/></span><div><h3>Song source</h3><p>Your lyrics & chords</p></div></div></div>
              <div className="desktop-color-settings"><ColorSettings colors={colors} open={colorsOpen} onToggle={() => setColorsOpen(!colorsOpen)} /></div>
              <div className="format-switch" role="group" aria-label="Source format">
                <button type="button" className={format === 'songpro' ? 'selected' : ''} aria-pressed={format === 'songpro'} onClick={() => changeFormat('songpro')}>SongPro</button>
                <button type="button" className={format === 'chordpro' ? 'selected' : ''} aria-pressed={format === 'chordpro'} onClick={() => changeFormat('chordpro')}>ChordPro</button>
              </div>
              {conversionError && <div className="source-warning" role="alert">{conversionError} Your source and format have not changed.</div>}
              <div className="editor-toolbar"><div><span className="editor-dot"/> <strong>{song.title || 'Untitled song'}</strong><span className="editor-extension">.{format}</span></div><span>Plain text</span></div>
              <div className="editor-body"><div ref={lineNumbersRef} className="line-numbers" aria-hidden="true">{Array.from({ length: lineCount }, (_, i) => <div key={i}>{i + 1}</div>)}</div><textarea aria-label="Song source" value={source} onChange={(event) => { setSource(event.target.value); setConversionError(''); }} onScroll={(event) => { if (lineNumbersRef.current) lineNumbersRef.current.scrollTop = event.currentTarget.scrollTop; }} spellCheck="false" wrap="off" /></div>
              <div className="editor-footer"><div><span className="green-dot"/> {lineCount} lines <span className="footer-divider">·</span> {format === 'songpro' ? 'SongPro' : 'ChordPro'} format</div><button onClick={() => setHelpOpen(!helpOpen)}><CircleHelp size={14}/> Syntax guide</button></div>
              <div className="panel-actions"><input ref={inputRef} type="file" accept=".songpro,.pro,.cho,.chopro,.chordpro,.txt,text/plain" hidden onChange={importFile}/><button className="button button-outline" onClick={() => inputRef.current?.click()}><ArrowUpFromLine size={15}/> Import file</button><button className="button button-outline" onClick={() => downloadSource(source, song.title, format)}><ArrowDownToLine size={15}/> Export source</button></div>
            </section>
            <section className={`preview-panel ${mobileView !== 'preview' ? 'mobile-hidden' : ''}`}>
              <div className="panel-heading"><div className="panel-title"><span className="panel-icon preview-icon"><FileText size={17}/></span><div><h3>Live preview <span className="live-tag"><span/> LIVE</span></h3><p>A little closer to the real thing</p></div></div><div className="template-control"><LayoutTemplate size={15}/><label htmlFor="template">Template</label><select id="template" value={template} onChange={(event) => setTemplate(event.target.value)}><option value="cards">Modern cards</option><option value="classic">Classic</option><option value="compact">Compact</option></select><ChevronDown size={14}/></div></div>
              <div className="mobile-color-settings"><ColorSettings colors={colors} open={colorsOpen} onToggle={() => setColorsOpen(!colorsOpen)} /></div>
              <TransposeControls song={song} selection={transposition} setSelection={setTransposition} unrecognized={transposed.unrecognized} />
              <TypographyControls typography={typography} />
              {song.warnings?.length > 0 && <div className="source-warning" role="status">Unsupported or invalid source directives: {song.warnings.join(', ')}. They remain in your source but are not rendered.</div>}
              <div className="preview-toolbar"><div><span className="preview-indicator"/><strong>PREVIEW</strong><span className="toolbar-separator"/> Letter portrait</div><span>Updates as you type <Sparkles size={14}/></span></div>
              <div className="preview-canvas"><Sheet ref={sheetRef} song={transposed.song} template={template} colors={colors} typography={typography.settings}/></div>
              <div className="preview-bottom"><div><span className="round-check"><Check size={13}/></span><span><strong>Looking good?</strong><small>Print or download your chart as a PDF.</small></span></div><div className="preview-actions"><button className="button button-outline" onClick={printSheet}><Printer size={16}/> Print / PDF</button><button className="button button-primary" onClick={exportPdf} disabled={exporting}><ArrowDownToLine size={16}/> {exporting ? 'Creating PDF...' : 'Download PDF'}</button></div></div>
              {exportError && <div className="source-warning" role="alert">{exportError}</div>}
            </section>
          </div>
          <div className="below-note"><span><BookOpen size={15}/> Made for musicians, by music lovers.</span><span>WRITE IT <b>✦</b> PLAY IT <b>✦</b> SHARE IT</span></div>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}

const page = document.body.dataset.page;
createRoot(document.getElementById('root')).render(<Consent>{page === 'terms' || page === 'privacy' ? <LegalPage page={page} /> : <App />}</Consent>);
