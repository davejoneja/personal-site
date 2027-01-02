const resume = document.getElementById('resume');
const reader = document.getElementById('resume-reader');
const documentView = document.getElementById('pdf');
const downloadPDF = resume.querySelector('a[download]');
const statusText = resume.querySelector('[role="status"]');
let readerRequest;

function showResumeMessage(message) {
    statusText.textContent = message;
    statusText.hidden = false;
}

function embedResumePDF() {
    const unavailable = () => showResumeMessage('This browser can’t display the PDF here. Use Download PDF to save a copy.');
    if (navigator.pdfViewerEnabled === false) {
        unavailable();
        return;
    }

    const viewer = document.createElement('object');
    viewer.type = 'application/pdf';
    viewer.data = downloadPDF.href + '#view=FitH&toolbar=1';
    viewer.setAttribute('aria-label', 'Dave Joneja’s resume');
    viewer.addEventListener('error', () => {
        if (!viewer.isConnected) return;
        viewer.remove();
        unavailable();
    });
    documentView.append(viewer);
}

// Load the reflowable copy only when the resume is opened, including on file://.
function loadReader() {
    return new Promise(resolve => {
        const script = document.createElement('script');
        script.src = 'resume/reader.js';
        script.onload = () => resolve(reader.dataset.pdfHash);
        script.onerror = () => resolve(null);
        document.head.append(script);
    });
}

async function checkReader() {
    const snapshot = loadReader();
    if (location.protocol === 'file:') return Boolean(await snapshot);

    // Avoid showing stale text after the PDF has been replaced.
    try {
        const response = await fetch(downloadPDF.href, { cache: 'no-cache' });
        if (response.status === 404) {
            downloadPDF.parentElement.hidden = true;
            return false;
        }
        if (!response.ok) return false;
        const bytes = await response.arrayBuffer();
        const expected = await snapshot;
        if (!expected) return false;
        if (!window.crypto.subtle) {
            // Plain HTTP previews on a local network lack Web Crypto.
            return bytes.byteLength === Number(reader.dataset.pdfSize);
        }
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        const hash = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
        return hash === expected;
    } catch {
        return false;
    }
}

async function showResume() {
    reader.hidden = true;
    statusText.hidden = true;
    documentView.replaceChildren();
    documentView.hidden = location.hash !== '#pdf';
    if (!documentView.hidden) {
        embedResumePDF();
        return;
    }

    readerRequest ??= checkReader();
    const available = await readerRequest;
    if (!documentView.hidden) return;
    reader.hidden = !available;
    if (!available) {
        showResumeMessage(downloadPDF.parentElement.hidden
            ? 'My resume will be available here soon.'
            : 'Download the PDF to read my latest resume.');
    }
}
