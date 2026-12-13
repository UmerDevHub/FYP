import path from 'node:path';
import {
  DAMAGE_CODES,
  DIAGRAM_GLASS,
  DIAGRAM_LIGHTS,
  DIAGRAM_PANELS,
  DIAGRAM_SIZE,
  DIAGRAM_WHEELS,
  findPanelMarks,
  hasPanelChecks,
} from '@v360/shared/carDiagram';
import { describeResult, getRating, makeSections } from '@v360/shared/inspectionScore';
import PDFDocument from 'pdfkit';
import { getPhotoPath } from './files.js';

// The inspection report as a PDF. It has the same parts, order and colours as the report page.
const LOGO = path.resolve(import.meta.dirname, '../assets/logo.png');

const INK = '#1c1b1a';
const MUTED = '#57534e';
const LINE = '#dddddd';
const BAR = '#3a3a3a';
const ORANGE = '#bc4b00';

const RESULT_FILLS = {
  good: '#eafdf1',
  fair: '#ffe3c8',
  poor: '#ffe0e0',
  not_applicable: '#f4f4f4',
};
const MARK_FILLS = { fair: '#ffe3c8', poor: '#ffc9c9' };

const MARGIN = 36;
const WIDTH = 595.28 - MARGIN * 2;
const COLUMN_GAP = 10;
const COLUMN = (WIDTH - COLUMN_GAP) / 2;
const NAME_WIDTH = COLUMN * 0.6;

function getBottom(doc) {
  return doc.page.height - MARGIN - 14;
}

// Starts a new page when the next part does not fit on this one.
function makeRoom(doc, height) {
  if (doc.y + height > getBottom(doc)) {
    doc.addPage();
    doc.y = MARGIN;
  }
}

function writeTitle(doc, text) {
  makeRoom(doc, 60);
  doc
    .font('Helvetica-Bold')
    .fontSize(13)
    .fillColor(INK)
    .text(text, MARGIN, doc.y + 14);
  doc.y += 6;
}

function writeHeader(doc, report) {
  doc.image(LOGO, MARGIN, MARGIN - 6, { width: 104 });
  doc.font('Helvetica-Bold').fontSize(18).fillColor(INK);
  doc.text('Car Inspection Report', MARGIN, MARGIN + 4, { width: WIDTH, align: 'center' });
  doc.font('Helvetica').fontSize(9).fillColor(MUTED);
  doc.text(`${report.results.length} points checked`, { width: WIDTH, align: 'center' });
  doc
    .moveTo(MARGIN, 88)
    .lineTo(MARGIN + WIDTH, 88)
    .lineWidth(0.7)
    .stroke(LINE);
  doc.y = 100;
}

// The circle that fills up to the rating
function drawRating(doc, x, y, radius, rating) {
  doc.lineWidth(7).circle(x, y, radius).stroke('#eeeeee');

  if (rating > 0) {
    const angle = Math.min(rating / 10, 0.9999) * 2 * Math.PI;
    const endX = x + radius * Math.sin(angle);
    const endY = y - radius * Math.cos(angle);
    const isLarge = angle > Math.PI ? 1 : 0;
    doc.lineCap('round');
    doc.path(`M${x} ${y - radius} A${radius} ${radius} 0 ${isLarge} 1 ${endX} ${endY}`);
    doc.stroke(ORANGE);
  }

  doc.font('Helvetica').fontSize(8).fillColor(MUTED);
  doc.text('Overall rating', x - radius, y - 14, { width: radius * 2, align: 'center' });
  doc.font('Helvetica-Bold').fontSize(17).fillColor(INK);
  const text = rating === null ? '-' : `${rating.toFixed(1)}/10`;
  doc.text(text, x - radius, y - 2, { width: radius * 2, align: 'center' });
}

function writeCar(doc, report, rating) {
  const top = doc.y;
  let photoWidth = 0;

  if (report.photos.length > 0) {
    doc.save().rect(MARGIN, top, 300, 170).clip();
    try {
      doc.image(getPhotoPath(report.photos[0].filePath), MARGIN, top, {
        cover: [300, 170],
        align: 'center',
        valign: 'center',
      });
      photoWidth = 300;
    } catch {
      // The photo file is missing: the report is still complete without it.
    }
    doc.restore();
  }

  const left = MARGIN + photoWidth + (photoWidth ? 16 : 0);
  const width = MARGIN + WIDTH - left;
  doc.font('Helvetica-Bold').fontSize(15).fillColor(INK);
  doc.text(report.title, left, top + 6, { width, align: 'center' });
  drawRating(doc, left + width / 2, top + 106, 46, rating);
  doc.y = top + 176;
}

function writeFacts(doc, facts) {
  writeTitle(doc, 'Car Details');
  const cell = WIDTH / 4;
  let top = doc.y;

  for (let place = 0; place < facts.length; place += 4) {
    makeRoom(doc, 34);
    top = doc.y;
    facts.slice(place, place + 4).forEach(([label, value], column) => {
      const x = MARGIN + column * cell;
      doc
        .font('Helvetica')
        .fontSize(8)
        .fillColor(MUTED)
        .text(label, x, top, { width: cell - 8 });
      doc.font('Helvetica-Bold').fontSize(9.5).fillColor(INK);
      doc.text(String(value ?? 'Not recorded'), x, top + 11, { width: cell - 8 });
    });
    doc.y = top + 34;
  }
}

// One thin bar for each section
function writeSummary(doc, sections, rating) {
  const scored = sections.filter((section) => section.percent !== null);
  const rows = Math.ceil(scored.length / 2);
  const height = 34 + rows * 24;
  makeRoom(doc, height + 14);

  const top = doc.y + 8;
  doc
    .lineWidth(0.8)
    .dash(3, { space: 2 })
    .rect(MARGIN, top, WIDTH, height)
    .stroke('#e0a77f')
    .undash();
  doc
    .font('Helvetica-Bold')
    .fontSize(11)
    .fillColor(INK)
    .text('Summary', MARGIN + 12, top + 10);
  if (rating !== null) {
    doc.text(`Overall rating: ${rating.toFixed(1)}/10`, MARGIN + 12, top + 10, {
      width: WIDTH - 24,
      align: 'right',
    });
  }

  const width = (WIDTH - 24 - 20) / 2;
  scored.forEach((section, place) => {
    const x = MARGIN + 12 + (place % 2) * (width + 20);
    const y = top + 30 + Math.floor(place / 2) * 24;
    doc.font('Helvetica').fontSize(8).fillColor(MUTED);
    doc.text(section.name.toUpperCase(), x, y, { width: width - 30, lineBreak: false });
    doc.fillColor(INK).text(`${section.percent}%`, x, y, { width, align: 'right' });
    doc.roundedRect(x, y + 11, width, 4, 2).fill('#dddddd');
    if (section.percent > 0) {
      doc.roundedRect(x, y + 11, Math.max((width * section.percent) / 100, 4), 4, 2).fill(ORANGE);
    }
  });
  doc.y = top + height;
}

function writeNotes(doc, heading, text) {
  if (!text) {
    return;
  }

  doc.font('Helvetica').fontSize(9);
  const height = doc.heightOfString(text, { width: WIDTH - 24 }) + 34;
  makeRoom(doc, height + 10);
  const top = doc.y + 10;
  doc.lineWidth(0.8).rect(MARGIN, top, WIDTH, height).fillAndStroke('#fffaf5', '#f0d3bd');
  doc.font('Helvetica-Bold').fontSize(9.5).fillColor('#8f3900');
  doc.text(heading, MARGIN + 12, top + 10);
  doc.font('Helvetica').fontSize(9).fillColor(INK);
  doc.text(text, MARGIN + 12, top + 23, { width: WIDTH - 24 });
  doc.y = top + height;
}

function drawShape(doc, shape, isMirrored, fill, stroke) {
  doc.save();
  if (isMirrored) {
    doc.transform(-1, 0, 0, 1, DIAGRAM_SIZE.width, 0);
  }
  doc.lineWidth(1.4).path(shape.path).fillAndStroke(fill, stroke);
  doc.restore();
}

// The car picture with a code on every marked panel, and what the codes mean beside it
function writeDiagram(doc, results) {
  if (!hasPanelChecks(results)) {
    return;
  }

  const scale = 0.42;
  const height = DIAGRAM_SIZE.height * scale;
  makeRoom(doc, height + 50);
  writeTitle(doc, 'Exterior Condition');
  const top = doc.y + 2;
  const marks = findPanelMarks(results);

  doc.save();
  doc.translate(MARGIN, top).scale(scale);
  for (const wheel of DIAGRAM_WHEELS) {
    doc.lineWidth(1.4).circle(wheel.x, wheel.y, 36).fillAndStroke('#ffffff', INK);
  }
  for (const panel of DIAGRAM_PANELS) {
    const mark = marks[panel.name];
    drawShape(doc, panel, panel.isMirrored, mark ? MARK_FILLS[mark.result] : '#ffffff', INK);
  }
  for (const [shapes, fill] of [
    [DIAGRAM_GLASS, '#dcecf0'],
    [DIAGRAM_LIGHTS, '#f7b25a'],
  ]) {
    for (const shape of shapes) {
      drawShape(doc, shape, false, fill, INK);
      if (shape.isBoth) drawShape(doc, shape, true, fill, INK);
    }
  }
  doc.font('Helvetica-Bold').fontSize(20).fillColor(INK);
  for (const panel of DIAGRAM_PANELS) {
    const mark = marks[panel.name];
    if (!mark) continue;
    doc.text(mark.code, panel.label[0] - 20, panel.label[1] - 8, { width: 40, align: 'center' });
  }
  doc.restore();

  const x = MARGIN + DIAGRAM_SIZE.width * scale + 24;
  const width = MARGIN + WIDTH - x;
  doc.y = top;
  const marked = Object.entries(marks);
  if (marked.length === 0) {
    doc.font('Helvetica').fontSize(9.5).fillColor(INK);
    doc.text('No marks found on the body panels.', x, doc.y, { width });
  }
  for (const [name, mark] of marked) {
    doc.font('Helvetica-Bold').fontSize(9).fillColor(INK);
    doc.text(`${mark.code}  ${name}`, x, doc.y, { width });
    if (mark.details) {
      doc.font('Helvetica').fontSize(8.5).fillColor(MUTED).text(mark.details, { width });
    }
    doc.y += 4;
  }

  doc
    .font('Helvetica-Bold')
    .fontSize(9.5)
    .fillColor(INK)
    .text('Legend', x, doc.y + 8, { width });
  doc.font('Helvetica').fontSize(8).fillColor(MUTED);
  for (const [code, meaning] of Object.entries(DAMAGE_CODES)) {
    doc.text(`${code}: ${meaning}`, x, doc.y + 1, { width });
  }
  doc.y = Math.max(doc.y, top + height);
}

// The height a check needs: its name and, under it, what the inspector wrote
function measureCheck(doc, item) {
  doc.font('Helvetica').fontSize(8.5);
  let height = doc.heightOfString(item.name, { width: NAME_WIDTH - 12 });
  if (item.remarks) {
    doc.fontSize(7.5);
    height += doc.heightOfString(item.remarks, { width: NAME_WIDTH - 12 }) + 1;
  }
  doc.font('Helvetica-Bold').fontSize(8.5);
  const valueWidth = COLUMN - NAME_WIDTH - 12;
  return Math.max(height, doc.heightOfString(describeResult(item), { width: valueWidth })) + 9;
}

function writeCheck(doc, item, x, y, height) {
  const valueWidth = COLUMN - NAME_WIDTH;
  doc.rect(x + NAME_WIDTH, y, valueWidth, height).fill(RESULT_FILLS[item.result] ?? '#ffffff');
  doc.lineWidth(0.5).rect(x, y, COLUMN, height).stroke(LINE);
  doc.font('Helvetica').fontSize(8.5).fillColor(INK);
  doc.text(item.name, x + 6, y + 5, { width: NAME_WIDTH - 12 });
  if (item.remarks) {
    doc
      .fontSize(7.5)
      .fillColor(MUTED)
      .text(item.remarks, { width: NAME_WIDTH - 12 });
  }
  doc.font('Helvetica-Bold').fontSize(8.5).fillColor(INK);
  doc.text(describeResult(item), x + NAME_WIDTH + 6, y + 5, { width: valueWidth - 12 });
}

function writeSection(doc, section) {
  makeRoom(doc, 70);
  const top = doc.y + 10;
  doc.rect(MARGIN, top, WIDTH, 20).fill(BAR);
  doc.font('Helvetica-Bold').fontSize(10).fillColor('#ffffff');
  doc.text(section.name, MARGIN + 10, top + 6);
  if (section.percent !== null) {
    doc.text(`${section.percent}%`, MARGIN, top + 6, { width: WIDTH - 10, align: 'right' });
  }
  doc.y = top + 20;

  for (const group of section.groups) {
    if (group.name && section.groups.length > 1) {
      makeRoom(doc, 40);
      const y = doc.y;
      doc.rect(MARGIN, y, WIDTH, 15).fill('#efefef');
      doc
        .font('Helvetica-Bold')
        .fontSize(8.5)
        .fillColor(INK)
        .text(group.name, MARGIN + 6, y + 4);
      doc.y = y + 15;
    }

    // Two checks beside each other
    for (let place = 0; place < group.results.length; place += 2) {
      const pair = group.results.slice(place, place + 2);
      const height = Math.max(...pair.map((item) => measureCheck(doc, item)));
      makeRoom(doc, height);
      const y = doc.y;
      pair.forEach((item, column) => {
        writeCheck(doc, item, MARGIN + column * (COLUMN + COLUMN_GAP), y, height);
      });
      doc.y = y + height;
    }
  }
}

function writePhotos(doc, photos) {
  if (photos.length === 0) {
    return;
  }

  makeRoom(doc, 220);
  writeTitle(doc, 'Photographs');

  for (let place = 0; place < photos.length; place += 2) {
    makeRoom(doc, 176);
    const top = doc.y + 4;
    photos.slice(place, place + 2).forEach((photo, column) => {
      const x = MARGIN + column * (COLUMN + COLUMN_GAP);
      doc.font('Helvetica').fontSize(8.5).fillColor(MUTED);
      try {
        doc.save().rect(x, top, COLUMN, 150).clip();
        doc.image(getPhotoPath(photo.filePath), x, top, {
          cover: [COLUMN, 150],
          align: 'center',
          valign: 'center',
        });
        doc.restore();
      } catch {
        doc.restore();
        doc.text('(photo file not found)', x, top + 70, { width: COLUMN, align: 'center' });
      }
      doc.text(photo.caption ?? '', x, top + 155, { width: COLUMN });
    });
    doc.y = top + 172;
  }
}

function writeDisclaimer(doc) {
  const text =
    'This report describes the car on the day of the inspection. It covers only the parts that could be seen and tested that day, and the mileage is the reading of the odometer. The condition can change after the inspection, so look at the car again before you buy it.';
  makeRoom(doc, 70);
  doc
    .font('Helvetica-Bold')
    .fontSize(9)
    .fillColor(INK)
    .text('Disclaimer', MARGIN, doc.y + 14);
  doc
    .font('Helvetica')
    .fontSize(8)
    .fillColor(MUTED)
    .text(text, MARGIN, doc.y + 3, { width: WIDTH });
}

// "Page 1 of 4" under every page. The bottom margin is off while writing, or a new page would start.
function writePageNumbers(doc, title) {
  const pages = doc.bufferedPageRange();
  for (let place = 0; place < pages.count; place += 1) {
    doc.switchToPage(place);
    doc.page.margins.bottom = 0;
    doc.font('Helvetica').fontSize(8).fillColor(MUTED);
    const y = doc.page.height - 28;
    doc.text(`AK Motors | ${title}`, MARGIN, y, { width: WIDTH, lineBreak: false });
    doc.text(`Page ${place + 1} of ${pages.count}`, MARGIN, y, { width: WIDTH, align: 'right' });
  }
}

export function sendInspectionPdf(res, report) {
  const doc = new PDFDocument({ size: 'A4', margin: MARGIN, bufferPages: true });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${report.fileName}"`);
  doc.pipe(res);

  const answered = report.results.filter((item) => item.result);
  const sections = makeSections(answered);
  const rating = getRating(answered);

  writeHeader(doc, report);
  writeCar(doc, report, rating);
  writeFacts(doc, report.facts);
  writeSummary(doc, sections, rating);
  writeNotes(doc, 'Documents', report.documentNotes);
  writeNotes(doc, 'Inspector comments', report.damageNotes);
  writeDiagram(doc, answered);
  for (const section of sections) {
    writeSection(doc, section);
  }
  writePhotos(doc, report.photos);
  writeDisclaimer(doc);
  writePageNumbers(doc, report.title);
  doc.end();
}
