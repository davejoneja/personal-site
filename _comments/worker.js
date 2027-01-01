const sites = new Set(['https://www.davejoneja.com', 'https://davejoneja.com']);
const posts = new Set(['dune', 'toronto']);

// The public API accepts only plain comment text. No accounts or author records.
export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const origin = request.headers.get('Origin');
        const local = ['localhost', '127.0.0.1'].includes(url.hostname);
        const localSite = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
        if (!sites.has(origin) && !(local && localSite)) {
            return new Response(null, { status: 403 });
        }

        const headers = {
            'Access-Control-Allow-Origin': origin,
            'Access-Control-Allow-Methods': 'GET, POST',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Vary': 'Origin',
            'Cache-Control': 'no-store'
        };
        const reply = (body, status = 200) => Response.json(body, { headers, status });
        const post = url.pathname.slice(1);
        if (!posts.has(post)) return reply(null, 404);
        if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
        if (!['GET', 'POST'].includes(request.method)) return reply(null, 405);

        if (request.method === 'POST') {
            // The network address is only used by the rate limiter, never written to D1.
            const key = request.headers.get('CF-Connecting-IP') || 'local';
            if (!(await env.POST_LIMIT.limit({ key })).success) return reply(null, 429);
            if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') {
                return reply(null, 415);
            }
            const length = Number(request.headers.get('Content-Length'));
            if (!length || length > 4096) return reply(null, 413);
        }

        await env.DB.prepare(`CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY,
            post TEXT NOT NULL,
            body TEXT NOT NULL,
            created_at TEXT NOT NULL
        )`).run();

        if (request.method === 'GET') {
            const { results } = await env.DB.prepare(
                'SELECT body, created_at FROM comments WHERE post = ? ORDER BY id DESC LIMIT 100'
            ).bind(post).all();
            return reply(results);
        }

        const data = await request.json().catch(() => null);
        const body = typeof data?.body === 'string' ? data.body.trim() : '';
        if (!body || body.length > 500) return reply(null, 400);
        const created_at = new Date().toISOString();
        await env.DB.prepare('INSERT INTO comments (post, body, created_at) VALUES (?, ?, ?)')
            .bind(post, body, created_at).run();
        return reply({ body, created_at }, 201);
    }
};
