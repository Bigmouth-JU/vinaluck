import path from 'path';
import type { IncomingMessage, ServerResponse } from 'http';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Serves /api/* during `npm run dev` with the same code the serverless functions use,
// so the API key stays in the server process and is never bundled for the browser.
function localApi(env: Record<string, string>): Plugin {
    const send = (res: ServerResponse, status: number, body: unknown) => {
        res.statusCode = status;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify(body));
    };
    const readBody = (req: IncomingMessage) => new Promise<string>((resolve, reject) => {
        let data = '';
        req.on('data', chunk => { data += chunk; if (data.length > 4000) reject(new Error('too large')); });
        req.on('end', () => resolve(data));
        req.on('error', reject);
    });
    return {
        name: 'vinaluck-local-api',
        configureServer(server) {
            server.middlewares.use('/api/lotto', async (_req, res) => {
                try {
                    const { getLotto } = await server.ssrLoadModule('/server/lotto.ts');
                    const payload = await getLotto();
                    send(res, payload.results.length > 0 ? 200 : 502, payload);
                } catch (err: any) {
                    send(res, 500, { results: [], errors: [String(err?.message ?? err)] });
                }
            });
            server.middlewares.use('/api/ai', async (req, res) => {
                if (req.method !== 'POST') return send(res, 405, { ok: false, reason: 'bad_request' });
                try {
                    const { runAi } = await server.ssrLoadModule('/server/ai.ts');
                    const body = JSON.parse(await readBody(req));
                    send(res, 200, await runAi(body, req.socket.remoteAddress ?? 'local', env));
                } catch {
                    send(res, 400, { ok: false, reason: 'bad_request' });
                }
            });
        },
    };
}

export default defineConfig(({ mode }) => {
    // Loaded for the dev API only. Nothing from here is exposed to client code.
    const env = loadEnv(mode, '.', '');
    return {
        server: {
            port: 3000,
            host: '0.0.0.0',
        },
        plugins: [react(), localApi(env)],
        resolve: {
            alias: {
                '@': path.resolve(__dirname, '.'),
            }
        }
    };
});
