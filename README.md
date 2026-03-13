# Distributed File Sharing System (Mini Cloud Storage)

Simple web-based mini cloud storage demonstrating distributed systems concepts: client-server architecture, file upload/download, concurrent access, and stateless server design.

Run:

1. Install dependencies

   npm install

2. Start server

   npm start

3. Open browser at http://localhost:3000

Project structure:

distributed-file-sharing-system/
├── server/
│   ├── server.js
│   ├── routes.js
│   └── uploads/ (stored files + metadata.json)
├── client/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── package.json
└── README.md
