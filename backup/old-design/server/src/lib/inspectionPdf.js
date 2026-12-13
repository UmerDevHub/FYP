import PDFDocument from 'pdfkit';
import { getPhotoPath } from './files.js';

const RESULT_WORDS = {
  good: 'Good',
  fair: 'Fair',
  poor: 'Poor',
  not_applicable: 'Not applicable',
};

function writeHeading(doc, text) {
  doc.moveDown(0.8).font('Helvetica-Bold').fontSize(13).text(text);
  doc.moveDown(0.3).font('Helvetica').fontSize(10);
}

function writeNotes(doc, heading, text) {
  if (!text) {
    return;
  }

  writeHeading(doc, heading);
  doc.text(text);
}

function writeChecklist(doc, results) {
  writeHeading(doc, 'Checklist');
  let category = null;

  for (const item of results) {
    if (item.category !== category) {
      category = item.category;
      doc.moveDown(0.4).font('Helvetica-Bold').text(category).font('Helvetica');
    }

    let resultText = RESULT_WORDS[item.result];
    if (!resultText) {
      resultText = 'No answer';
    }

    let remarks = '';
    if (item.remarks) {
      remarks = ` (${item.remarks})`;
    }

    doc.text(`${item.name}: ${resultText}${remarks}`);
  }
}

function writePhotos(doc, photos) {
  if (photos.length === 0) {
    return;
  }

  writeHeading(doc, 'Photographs');

  for (const photo of photos) {
    const isRoomLeft = doc.y + 210 < doc.page.height - doc.page.margins.bottom;
    if (!isRoomLeft) {
      doc.addPage();
    }

    try {
      doc.image(getPhotoPath(photo.filePath), { fit: [260, 180] });
    } catch {
      doc.text('(photo file not found)');
    }

    let caption = '';
    if (photo.caption) {
      caption = photo.caption;
    }

    doc.text(caption).moveDown(0.5);
  }
}

export function sendInspectionPdf(res, report) {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${report.fileName}"`);
  doc.pipe(res);

  doc.font('Helvetica-Bold').fontSize(18).text('Inspection report');
  doc.fontSize(14).text(report.title).moveDown(0.5).font('Helvetica').fontSize(10);

  for (const [label, value] of report.facts) {
    doc.text(`${label}: ${value}`);
  }

  writeNotes(doc, 'Documents', report.documentNotes);
  writeNotes(doc, 'Damage and repaint', report.damageNotes);
  writeChecklist(doc, report.results);
  writePhotos(doc, report.photos);
  doc.end();
}
