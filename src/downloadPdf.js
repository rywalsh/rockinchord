import { chartTitle, pdfFilename } from './chartExport';

const PAGE_WIDTH = 7.6;
const PAGE_HEIGHT = 10.1;

export class PdfLayoutError extends Error {}

function createPage(sheet, first) {
  const page = sheet.cloneNode(false);
  page.classList.add('pdf-export-page');
  if (first) {
    page.append(sheet.querySelector('.sheet-header').cloneNode(true));
    const map = sheet.querySelector('.song-map');
    if (map) page.append(map.cloneNode(true));
  }
  const columns = document.createElement('div');
  columns.className = 'pdf-export-columns';
  for (let i = 0; i < 2; i++) {
    const column = document.createElement('div');
    column.className = 'pdf-export-column';
    columns.append(column);
  }
  page.append(columns, sheet.querySelector('.sheet-footer').cloneNode(true));
  return page;
}

function paginate(sheet, overlay) {
  const pages = [];
  let column;
  let columnIndex = 2;

  function nextColumn() {
    if (columnIndex === 2) {
      const page = createPage(sheet, pages.length === 0);
      overlay.append(page);
      pages.push(page);
      columnIndex = 0;
    }
    column = pages.at(-1).querySelectorAll('.pdf-export-column')[columnIndex++];
    if (column.clientHeight < 1 || pages.at(-1).scrollWidth > pages.at(-1).clientWidth + 1) {
      throw new PdfLayoutError('The chart header or song structure is too large to fit on a PDF page.');
    }
  }

  function fits() {
    if (column.scrollWidth > column.clientWidth + 1) {
      throw new PdfLayoutError('A chart line or section heading is too wide for a PDF column. Shorten it or reduce the font size.');
    }
    return column.scrollHeight <= column.clientHeight + 1;
  }

  nextColumn();
  const empty = sheet.querySelector('.empty-sheet');
  if (empty) column.append(empty.cloneNode(true));
  for (const section of sheet.querySelectorAll('.song-section')) {
    const whole = section.cloneNode(true);
    column.append(whole);
    if (fits()) continue;
    whole.remove();
    if (column.children.length) {
      nextColumn();
      column.append(whole);
      if (fits()) continue;
      whole.remove();
    }

    const fragment = () => {
      const part = section.cloneNode(true);
      part.querySelector('.section-content').replaceChildren();
      column.append(part);
      return part;
    };
    let part = fragment();
    let content = part.querySelector('.section-content');
    for (const line of section.querySelector('.section-content').children) {
      const copy = line.cloneNode(true);
      content.append(copy);
      if (fits()) continue;
      copy.remove();
      if (!content.children.length) {
        part.remove();
        if (pages.length > 1) throw new PdfLayoutError('A chart line is too tall for a PDF column. Shorten it or reduce the font size.');
        while (pages.length === 1) nextColumn();
        part = fragment();
        content = part.querySelector('.section-content');
        content.append(copy);
        if (!fits()) throw new PdfLayoutError('A chart line is too tall for a PDF column. Shorten it or reduce the font size.');
        continue;
      }
      nextColumn();
      part = fragment();
      content = part.querySelector('.section-content');
      content.append(copy);
      if (!fits()) throw new PdfLayoutError('A chart line is too tall for a PDF column. Shorten it or reduce the font size.');
    }
    if (!fits()) throw new PdfLayoutError('A chart section is too large to fit on a PDF page.');
  }
  return pages;
}

export async function downloadPdf(sheet, song) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);
  await document.fonts.ready;
  const overlay = document.createElement('div');
  overlay.className = 'pdf-export-overlay';
  document.body.append(overlay);
  try {
    const pages = paginate(sheet, overlay);
    const pdf = new jsPDF({ unit: 'in', format: 'letter', orientation: 'portrait' });
    pdf.setProperties({ title: chartTitle(song), author: song.artist || song.subtitle || '' });
    for (const [index, page] of pages.entries()) {
      const canvas = await html2canvas(page, { scale: 2, backgroundColor: '#ffffff', logging: false });
      if (index) pdf.addPage();
      pdf.addImage(canvas, 'JPEG', 0.45, 0.45, PAGE_WIDTH, PAGE_HEIGHT, undefined, 'FAST');
    }
    pdf.save(pdfFilename(song));
  } finally {
    overlay.remove();
  }
}
