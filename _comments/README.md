# Journal comments

Opening `journal.html` as a file gives you a preview. Comments in this mode stay in that browser and never get uploaded. The public site needs the Worker URL before it accepts shared replies.

## Enable public comments

1. In the repo, open a terminal in `_comments`. Run `npx wrangler@4 login` with the Cloudflare account you want to use.
2. Run `npx wrangler@4 deploy`. Wrangler can [provision the D1 database](https://developers.cloudflare.com/workers/wrangler/configuration/#automatic-provisioning) for the DB binding. Retain the binding ID if Wrangler writes it into the config. The Worker creates the comments table on first use.
3. In `journal.html`, set `data-comments-url` to the HTTPS Worker URL printed during deployment. Use the base URL with no post name. Only the public URL belongs in the HTML.
4. Publish the site through your usual GitHub Pages workflow. Open a thread on your domain, submit a test reply, and check it in another browser.

## Local development

Run `npx wrangler@4 dev --local --ip 127.0.0.1 --port 8787` from this folder. Serve the site over HTTP on localhost from a separate terminal. Pages on localhost use the local Worker and its separate test database.

## Privacy and moderation

Replies are public immediately. No name, email, or account is requested. The database stores a row ID, the post identifier, the text, and a timestamp. The Worker uses the connection IP for rate limiting and never writes it to D1. Hosting providers still handle network data.

The newest 100 replies appear under each entry. Older replies remain in the database. To remove an unwanted reply, open the bound D1 database in Cloudflare, inspect the comments table, and delete the row by ID. To pause new replies, disable posting in the Worker.

For a new journal entry, give its article a unique, stable ID, include the same comments details element, and add that ID to the allowed posts in `worker.js` before redeploying.
