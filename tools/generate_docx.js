const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, HeadingLevel, TextRun, Media } = require('docx');

function readRTF(rtfPath){
  // We already have case-study.rtf; for simplicity read the RTF as plain text and extract visible sections roughly.
  return fs.readFileSync(rtfPath, 'utf8');
}

function makeDocx(outPath){
  const rtf = readRTF(path.join(__dirname, '..', 'case-study.rtf'));
  // crude split by lines and remove RTF tags
  const text = rtf.replace(/\\[a-z]+[0-9]*|\{\\[^}]+\}|[{}]|;|\n/g, '\n').replace(/\n\s+/g,'\n');
  const lines = text.split('\n').map(l=>l.trim()).filter(Boolean);

  const doc = new Document();

  // Title
  doc.addSection({ children: [
    new Paragraph({ text: 'Distributed File Sharing System (Mini Cloud Storage)', heading: HeadingLevel.TITLE }),
    new Paragraph({ text: 'Case Study', spacing: { before: 200 } }),
  ]});

  const paras = lines.slice(3).map(l => new Paragraph(l));
  doc.addSection({ children: paras });

  Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync(outPath, buffer);
    console.log('Wrote', outPath);
  }).catch(err => console.error(err));
}

if (require.main === module) {
  const out = path.join(__dirname, '..', 'case-study.docx');
  makeDocx(out);
}
