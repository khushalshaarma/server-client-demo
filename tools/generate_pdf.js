const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

async function build() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'tools', 'case-study.html'), 'utf8');
  const browser = await puppeteer.launch({args:['--no-sandbox','--disable-setuid-sandbox']});
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  const out = path.join(__dirname, '..', 'case-study.pdf');
  await page.pdf({ path: out, format: 'A4', printBackground: true, margin: { top: '20mm', bottom: '20mm', left: '16mm', right: '16mm' } });
  await browser.close();
  console.log('Wrote', out);
}

if (require.main === module) build().catch(err=>{ console.error(err); process.exit(1)});
