const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, HeadingLevel, TextRun } = require('docx');

const content = {
  title: 'Distributed File Sharing System (Mini Cloud Storage)',
  subtitle: 'Case Study',
  summary: `This case study describes the design, implementation, and evaluation of a small distributed file sharing system built as a teaching/demo project. It highlights how the system demonstrates key distributed systems concepts and provides instructions to run and extend the project.`,
  projectSummary: `This mini cloud storage project implements a web-based client-server application where multiple clients can upload, list, and download files stored on a central server. The implementation uses Node.js + Express on the backend with Multer for file uploads, and a lightweight HTML/CSS/JavaScript frontend. Socket.IO provides optional real-time notifications to connected clients when new files are uploaded.`,
  goals: [
    'Demonstrate client-server architecture and stateless REST API design.',
    'Provide concurrent upload/download access from multiple clients.',
    'Store uploaded files on the server filesystem under an uploads directory and maintain lightweight metadata.',
    'Present a clean, modern, and responsive UI with real-time update cues.'
  ],
  architectureIntro: `The system follows a straightforward client-server model: a single Express server exposes REST endpoints used by browser clients. Key components:`,
  architectureList: [
    'Client UI: Static single-page HTML/CSS/JS served by the Express server. Shows an upload control, progress bar, file list, search, and download links.',
    'API Server: Express endpoints implement upload, list, and download (POST /upload, GET /files, GET /download/:filename).',
    'Storage: Files are stored on disk under server/uploads. A small JSON metadata file tracks original filename, stored name, size, and upload timestamp.',
    'Real-time layer: Socket.IO broadcasts a fileUploaded event with metadata when a new file is stored; clients refresh their file lists on receipt.'
  ],
  highlights: [
    'Multer storage: Files are saved with unique stored names (timestamp + random suffix) to avoid collisions. The original filename is preserved in metadata for friendly downloads.',
    'Stateless APIs: The server exposes REST endpoints without session state. All persistent data resides on disk (files + metadata). This design makes it straightforward to scale by replacing disk storage with a shared object store and moving metadata to a database.',
    'Concurrency: Express + Node support concurrent requests. Multer handles streaming file uploads; simultaneous uploads are handled without blocking. Socket.IO handles event delivery to many clients.'
  ],
  ui: [
    'Prominent header and subtitle.',
    'Upload card with hidden file input, chosen filename display, progress bar, and actions.',
    'Files table with search, download action, and friendly size/time formatting.',
    'Animated background: a canvas-based 3D-style network visualization to reinforce the distributed systems theme.'
  ],
  howToRun: [
    'Install dependencies: npm install',
    'Start server: npm start',
    'Open UI: http://localhost:3000'
  ],
  designDecisions: [
    'Using filesystem storage: For a mini project the filesystem is simple and observable. To demonstrate distributed storage in a real deployment you would replace it with an external object store (S3) or shared filesystem (NFS, Ceph).',
    'Metadata file: A single JSON file is easy to implement but not suitable for concurrent writes at scale. For production use a transactional database (SQLite, Postgres, MongoDB) should be used.',
    'Real-time notifications: Using WebSockets shows immediately how multi-client state can be synchronized; however, it is optional and the core functionality works without it. The system remains stateless relative to HTTP requests.'
  ],
  concepts: [
    'Client-server architecture and stateless REST APIs.',
    'Distributed file system concept (files stored separately from clients, retrievable via network).',
    'Concurrent access and eventual consistency for client views (clients poll or listen for events).',
    'Real-time event broadcast (WebSocket) for timely synchronization.'
  ],
  evaluation: [
    'Upload throughput and latency for different file sizes and concurrency levels.',
    'Server CPU/memory under load.',
    'Timeliness of real-time notifications measured across N clients.'
  ],
  limitations: [
    'Single-server storage: not fault-tolerant or highly available as-is.',
    'Metadata JSON does not scale for concurrent writes; race conditions are possible if multiple uploads finish simultaneously.',
    'No authentication, access controls, or virus scanning implemented.'
  ],
  futureWork: [
    'Move file storage to S3 / object store and metadata into a database (SQLite / Postgres / MongoDB).',
    'Add authentication and per-user isolation (JWT, sessions).',
    'Replace metadata JSON with transactional DB writes; add pagination, sorting, and search server-side.',
    'Implement resumable chunked uploads for large files and better client feedback.',
    'Add access control lists, logging, and monitoring.'
  ],
  appendix: [
    'server/server.js — Express server + Socket.IO setup.',
    'server/routes.js — Multer upload handling and REST endpoints.',
    'server/uploads/ — Stored files and metadata.json.',
    'client/index.html, client/style.css, client/script.js — Frontend UI and logic.',
    'client/bg.js — Canvas-based animated network background.'
  ]
};

function makeDocx(outPath){
  const children = [];
  children.push(new Paragraph({ text: content.title, heading: HeadingLevel.TITLE }));
  children.push(new Paragraph({ text: content.subtitle, spacing: { before: 200 } }));
  children.push(new Paragraph({ text: '' }));

  children.push(new Paragraph(content.summary));
  children.push(new Paragraph({ text: 'Project Summary', heading: HeadingLevel.HEADING_2 }));
  children.push(new Paragraph(content.projectSummary));

  children.push(new Paragraph({ text: 'Goals', heading: HeadingLevel.HEADING_2 }));
  content.goals.forEach(g => children.push(new Paragraph({ text: '• ' + g })));

  children.push(new Paragraph({ text: 'Architecture', heading: HeadingLevel.HEADING_2 }));
  children.push(new Paragraph(content.architectureIntro));
  content.architectureList.forEach(i => children.push(new Paragraph({ text: '• ' + i })));

  children.push(new Paragraph({ text: 'Implementation Highlights', heading: HeadingLevel.HEADING_2 }));
  content.highlights.forEach(i => children.push(new Paragraph({ text: '• ' + i })));

  children.push(new Paragraph({ text: 'User Interface and UX', heading: HeadingLevel.HEADING_2 }));
  content.ui.forEach(i => children.push(new Paragraph({ text: '• ' + i })));

  children.push(new Paragraph({ text: 'How to Run', heading: HeadingLevel.HEADING_2 }));
  content.howToRun.forEach(i => children.push(new Paragraph({ text: '• ' + i })));

  children.push(new Paragraph({ text: 'Design Decisions and Rationale', heading: HeadingLevel.HEADING_2 }));
  content.designDecisions.forEach(i => children.push(new Paragraph({ text: '• ' + i })));

  children.push(new Paragraph({ text: 'Distributed Systems Concepts Demonstrated', heading: HeadingLevel.HEADING_2 }));
  content.concepts.forEach(i => children.push(new Paragraph({ text: '• ' + i })));

  children.push(new Paragraph({ text: 'Evaluation and Metrics (suggested)', heading: HeadingLevel.HEADING_2 }));
  content.evaluation.forEach(i => children.push(new Paragraph({ text: '• ' + i })));

  children.push(new Paragraph({ text: 'Limitations', heading: HeadingLevel.HEADING_2 }));
  content.limitations.forEach(i => children.push(new Paragraph({ text: '• ' + i })));

  children.push(new Paragraph({ text: 'Future Work / Improvements', heading: HeadingLevel.HEADING_2 }));
  content.futureWork.forEach(i => children.push(new Paragraph({ text: '• ' + i })));

  children.push(new Paragraph({ text: 'Appendix: Key Files', heading: HeadingLevel.HEADING_2 }));
  content.appendix.forEach(i => children.push(new Paragraph({ text: '• ' + i })));

  children.push(new Paragraph({ text: 'End of document', spacing: { before: 200 } }));

  const doc = new Document({
    creator: 'Distributed File Sharing System',
    description: 'Case study generated from project',
    sections: [{ children }],
  });

  Packer.toBuffer(doc).then(buffer => fs.writeFileSync(outPath, buffer)).then(()=> console.log('Wrote', outPath)).catch(err=>console.error(err));
}

if (require.main === module) {
  const out = path.join(__dirname, '..', 'case-study.docx');
  makeDocx(out);
}
