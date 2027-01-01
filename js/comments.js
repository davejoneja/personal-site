const journal = document.getElementById('journal');
const preview = location.protocol === 'file:';
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const endpoint = local ? 'http://127.0.0.1:8787' : journal.dataset.commentsUrl.replace(/\/$/, '');
const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });

function commentRow(comment) {
    const row = document.createElement('li');
    const time = document.createElement('time');
    time.dateTime = comment.created_at;
    time.textContent = dateFormat.format(new Date(comment.created_at));
    const text = document.createElement('p');
    text.textContent = comment.body;
    row.append(time, text);
    return row;
}

for (const thread of journal.querySelectorAll('.comments')) {
    thread.append(document.getElementById('thread').content.cloneNode(true));
    const status = thread.querySelector('[role="status"]');
    const form = thread.querySelector('form');
    const list = thread.querySelector('ol');
    const input = form.elements.body;
    const submit = form.querySelector('button');
    const post = thread.closest('article').id;
    const url = endpoint + '/' + post;
    const previewKey = 'journal-preview-' + post;
    const readPreview = () => JSON.parse(localStorage.getItem(previewKey) || '[]');
    if (preview) {
        form.querySelector('span').textContent = 'Preview · This browser only';
    } else if (!endpoint) {
        thread.querySelector('summary').textContent = 'Comments';
        status.textContent = 'Comments are not open yet.';
        continue;
    }
    form.hidden = false;

    let busy = false;
    thread.addEventListener('toggle', async () => {
        if (!thread.open || busy) return;
        busy = true;
        submit.disabled = true;
        status.textContent = 'Loading comments…';
        try {
            let comments;
            if (preview) {
                comments = readPreview();
            } else {
                const result = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer' });
                if (!result.ok) throw new Error();
                comments = await result.json();
            }
            list.replaceChildren(...comments.map(commentRow));
            status.textContent = '';
        } catch {
            status.textContent = 'Couldn’t load comments. Reopen this thread to try again.';
        } finally {
            busy = false;
            submit.disabled = false;
        }
    });

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (busy) return;
        const body = input.value.trim();
        if (!body) {
            status.textContent = 'Write a comment before posting.';
            input.focus();
            return;
        }
        busy = true;
        submit.disabled = true;
        input.readOnly = true;
        status.textContent = 'Posting…';
        try {
            if (preview) {
                const comment = { body, created_at: new Date().toISOString() };
                localStorage.setItem(previewKey, JSON.stringify([comment, ...readPreview()].slice(0, 100)));
                list.prepend(commentRow(comment));
                form.reset();
                status.textContent = 'Saved in this browser only.';
                return;
            }
            const result = await fetch(url, {
                method: 'POST',
                credentials: 'omit',
                referrerPolicy: 'no-referrer',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ body })
            });
            if (result.status === 429) {
                status.textContent = 'Please wait a minute before posting again.';
                return;
            }
            if (!result.ok) throw new Error();
            list.prepend(commentRow(await result.json()));
            form.reset();
            status.textContent = 'Comment posted.';
        } catch {
            status.textContent = 'Couldn’t confirm your comment. Check the thread before retrying.';
        } finally {
            busy = false;
            input.readOnly = false;
            submit.disabled = false;
        }
    });
}
