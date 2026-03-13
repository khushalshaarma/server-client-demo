const uploadForm = document.getElementById('uploadForm');
const fileInput = document.getElementById('fileInput');
const progressWrap = document.getElementById('progressWrap');
const progressBar = document.getElementById('progressBar');
const messageEl = document.getElementById('message');
const filesBody = document.getElementById('filesBody');
const refreshBtn = document.getElementById('refreshBtn');
const fileLabel = document.getElementById('fileLabel');
const selectedName = document.getElementById('selectedName');
const searchInput = document.getElementById('searchInput');

const socket = io();
socket.on('connect', () => console.log('connected to server via websocket'));
socket.on('fileUploaded', (entry) => {
  // Prepend the new file to the list
  fetchFiles();
});

function humanSize(bytes){
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B','KB','MB','GB','TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function timeAgo(ts){
  const s = Math.floor((Date.now() - ts)/1000);
  if (s < 60) return s + 's ago';
  const m = Math.floor(s/60);
  if (m < 60) return m + 'm ago';
  const h = Math.floor(m/60);
  if (h < 24) return h + 'h ago';
  const d = Math.floor(h/24);
  return d + 'd ago';
}

function setMessage(text, error){
  messageEl.textContent = text || '';
  messageEl.style.color = error ? 'crimson' : '';
}

uploadForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const file = fileInput.files[0];
  if (!file) { setMessage('Select a file to upload', true); return; }

  const form = new FormData();
  form.append('file', file);

  const xhr = new XMLHttpRequest();
  xhr.open('POST', '/upload');

  xhr.upload.onprogress = function (ev) {
    if (ev.lengthComputable) {
      progressWrap.hidden = false;
      const pct = Math.round((ev.loaded / ev.total) * 100);
      progressBar.style.width = pct + '%';
    }
  };

  xhr.onload = function () {
    progressBar.style.width = '0%';
    progressWrap.hidden = true;
    if (xhr.status === 200) {
      setMessage('Upload successful');
      fileInput.value = '';
      fetchFiles();
    } else {
      setMessage('Upload failed: ' + xhr.responseText, true);
    }
  };

  xhr.onerror = function () {
    setMessage('Upload error', true);
    progressWrap.hidden = true;
  };

  xhr.send(form);
});

refreshBtn.addEventListener('click', fetchFiles);

fileInput.addEventListener('change', () => {
  const f = fileInput.files[0];
  selectedName.textContent = f ? `${f.name} · ${humanSize(f.size)}` : 'No file chosen';
});

searchInput && searchInput.addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  Array.from(filesBody.querySelectorAll('tr')).forEach(tr => {
    const name = tr.dataset && tr.dataset.name ? tr.dataset.name.toLowerCase() : '';
    if (!q) { tr.style.display = ''; return; }
    tr.style.display = name.includes(q) ? '' : 'none';
  });
});

function fetchFiles(){
  fetch('/files')
    .then(r => r.json())
    .then(list => {
      renderFiles(list);
    })
    .catch(err => {
      console.error(err);
      setMessage('Failed to fetch files', true);
    });
}

function renderFiles(list){
  filesBody.innerHTML = '';
  if (!list || list.length === 0) {
    filesBody.innerHTML = '<tr><td colspan="4" class="muted">No files yet</td></tr>';
    return;
  }

  list.forEach(item => {
    const tr = document.createElement('tr');
    tr.className = 'file-row';
    tr.dataset.name = (item.originalName || item.storedName);
    const nameTd = document.createElement('td');
    nameTd.textContent = item.originalName || item.storedName;

    const sizeTd = document.createElement('td');
    sizeTd.textContent = humanSize(item.size || 0);

    const timeTd = document.createElement('td');
    timeTd.textContent = item.uploadTime ? timeAgo(item.uploadTime) : '-';

    const actionTd = document.createElement('td');
    const a = document.createElement('a');
    a.href = '/download/' + encodeURIComponent(item.storedName);
    a.textContent = 'Download';
    a.className = 'download-link';
    actionTd.appendChild(a);

    tr.appendChild(nameTd);
    tr.appendChild(sizeTd);
    tr.appendChild(timeTd);
    tr.appendChild(actionTd);
    filesBody.appendChild(tr);
  });
}

// Initial load
fetchFiles();
