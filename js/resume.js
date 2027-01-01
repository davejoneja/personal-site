const resume = document.getElementById('resume');
const pdfLink = resume.querySelector('a');
const statusText = resume.querySelector('[role="status"]');

function showMessage(message) {
    if (message) statusText.textContent = message;
    else pdfLink.hidden = true;
    statusText.hidden = false;
}

async function showResume() {
    // Check for the file before embedding it so a missing PDF never shows a 404 page.
    if (location.protocol !== 'file:') {
        try {
            const response = await fetch(pdfLink.href, { method: 'HEAD', cache: 'no-store' });
            if (response.status === 404) {
                showMessage();
                return;
            }
        } catch {
            // Some hosts don't support HEAD. Let the browser try the PDF directly.
        }
    }

    if (navigator.pdfViewerEnabled === false) {
        showMessage('Use the Open PDF link to view my resume.');
        return;
    }

    const viewer = document.createElement('object');
    viewer.type = 'application/pdf';
    viewer.data = pdfLink.href + '#view=FitH&navpanes=0&toolbar=0';
    viewer.setAttribute('aria-label', 'Dave Joneja’s resume');
    viewer.append(pdfLink);
    viewer.addEventListener('error', () => {
        viewer.remove();
        showMessage();
    });
    resume.append(viewer);
}

showResume();
