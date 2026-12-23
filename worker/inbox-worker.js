// Get a grip inbox: a holding place for tasks sent from Claude, Gemini, Codex, a browser button or the Android share menu.
// Nothing here is a copy of the owner's task list. Each pending item sits in KV until the app files or dismisses it.
//   POST /add        {title, details?, subtasks?[], due?, source?, id?}  (due = YYYY-MM-DD)      add one (id = optional "same task, don't repeat me" key)
//   GET  /list                                                           everything waiting
//   POST /ack        {ids:[...]}                                         delete items the app has dealt with
//   POST /mcp/<key>  JSON-RPC (Model Context Protocol), one tool: add_task
// Every call needs the secret key (Authorization: Bearer <key>, or X-Key). The key is the Worker secret INBOX_KEY.
const APP_ORIGIN = 'https://dmhmca.github.io';
const MAX_PENDING = 200;
const clip = (s, n) => String(s == null ? '' : s).slice(0, n);
function same(a, b) { // constant-time-ish string compare
  a = String(a); b = String(b); if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0;
}
function cors(req, anyOrigin) {
  const o = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': anyOrigin ? '*' : (o === APP_ORIGIN ? o : APP_ORIGIN),
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Key',
    'Access-Control-Max-Age': '86400', 'Vary': 'Origin'
  };
}
const json = (o, s, h) => new Response(JSON.stringify(o), { status: s || 200, headers: { ...(h || {}), 'Content-Type': 'application/json' } });
function clean(b) {
  if (!b || typeof b !== 'object') return null;
  const title = clip(b.title, 500).trim(); if (!title) return null;
  const subs = Array.isArray(b.subtasks) ? b.subtasks.map(x => clip(x, 300).trim()).filter(Boolean).slice(0, 50) : [];
  const out = { title, details: clip(b.details, 8000).trim(), subtasks: subs, source: clip(b.source, 120).trim() };
  const due = clip(b.due, 10).trim();
  if (/^\d{4}-\d\d-\d\d$/.test(due) && !isNaN(Date.parse(due + 'T00:00:00Z')) && new Date(due + 'T00:00:00Z').toISOString().slice(0, 10) === due) out.due = due;
  return out;
}
async function add(env, b) {
  const c = clean(b); if (!c) return { error: 'a title is needed', status: 400 };
  const idKey = b.id ? clip(b.id, 64).replace(/[^A-Za-z0-9_-]/g, '') : '';
  const id = idKey || (Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
  const key = 'i:' + id;
  const have = await env.INBOX.get(key);
  if (have) return { ok: true, id, duplicate: true };
  const list = await env.INBOX.list({ prefix: 'i:', limit: MAX_PENDING + 1 });
  if (list.keys.length >= MAX_PENDING) return { error: 'the inbox is full (200 waiting); open Get a grip and clear it', status: 429 };
  await env.INBOX.put(key, JSON.stringify({ id, ...c, at: new Date().toISOString() }));
  return { ok: true, id };
}
async function pending(env) {
  const list = await env.INBOX.list({ prefix: 'i:', limit: MAX_PENDING });
  const out = [];
  for (const k of list.keys) { const v = await env.INBOX.get(k.name, 'json'); if (v) out.push(v); }
  out.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
  return out;
}
const TOOL = {
  name: 'add_task',
  description: 'Put a to-do for the user into their Get a grip inbox (a holding list on their phone; they decide later what to do with it). ASK THE USER before calling: say the wording you would use, with any steps, and wait for a yes. Never add silently. One task per call. Use "subtasks" for ordered steps and "details" for notes, links or context. Say in "source" where you are working, for example "Claude Code on the 4080, AI Tracker".',
  inputSchema: { type: 'object', properties: {
    title: { type: 'string', description: 'The task, short and in plain English, for example "Retire the eBay copy on the 4080".' },
    details: { type: 'string', description: 'Optional notes, links or context.' },
    subtasks: { type: 'array', items: { type: 'string' }, description: 'Optional steps, in order.' },
    due: { type: 'string', description: 'Optional date the task is due or should be looked at, as YYYY-MM-DD, for example 2027-03-15. Only set it when the user gave or agreed a date; otherwise leave it out.' },
    source: { type: 'string', description: 'Where this came from.' } }, required: ['title'] }
};
async function mcp(env, req) {
  let m; try { m = await req.json(); } catch (e) { return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'bad json' } }, 400); }
  const reply = (result) => json({ jsonrpc: '2.0', id: m.id, result });
  if (m.method === 'initialize') return reply({ protocolVersion: (m.params && m.params.protocolVersion) || '2025-03-26', capabilities: { tools: {} }, serverInfo: { name: 'get-a-grip-inbox', version: '1' } });
  if (m.method === 'ping') return reply({});
  if (m.method === 'tools/list') return reply({ tools: [TOOL] });
  if (m.method === 'tools/call') {
    if (!m.params || m.params.name !== 'add_task') return json({ jsonrpc: '2.0', id: m.id, error: { code: -32602, message: 'unknown tool' } });
    const r = await add(env, m.params.arguments);
    if (r.error) return reply({ isError: true, content: [{ type: 'text', text: 'Not added: ' + r.error }] });
    return reply({ content: [{ type: 'text', text: r.duplicate ? 'That task was already in the inbox.' : 'Added to the Get a grip inbox. It will appear on the phone the next time the app is opened.' }] });
  }
  if (m.id === undefined) return new Response(null, { status: 202 }); // notifications
  return json({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'method not found' } });
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname;
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req, p === '/add') });
    const wantsAny = p === '/add';
    const h = cors(req, wantsAny);
    if (!env.INBOX_KEY || String(env.INBOX_KEY).length < 20) return json({ error: 'not set up' }, 503, h);
    const m = p.match(/^\/mcp\/([^/]+)$/);
    if (m) {
      if (!same(decodeURIComponent(m[1]), env.INBOX_KEY)) return json({ error: 'no' }, 401);
      if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
      return mcp(env, req);
    }
    const bearer = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '') || req.headers.get('X-Key') || '';
    if (!same(bearer, env.INBOX_KEY)) return json({ error: 'wrong or missing key' }, 401, h);
    if (p === '/add' && req.method === 'POST') {
      let b; try { b = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400, h); }
      const r = await add(env, b); return json(r, r.status || 200, h);
    }
    if (p === '/list' && req.method === 'GET') return json({ items: await pending(env) }, 200, h);
    if (p === '/ack' && req.method === 'POST') {
      let b; try { b = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400, h); }
      const ids = (Array.isArray(b && b.ids) ? b.ids : []).slice(0, 200);
      for (const id of ids) await env.INBOX.delete('i:' + clip(id, 64).replace(/[^A-Za-z0-9_-]/g, ''));
      return json({ ok: true, removed: ids.length }, 200, h);
    }
    return json({ error: 'not found' }, 404, h);
  }
};
