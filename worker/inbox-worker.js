// Get a grip inbox: a holding place for tasks sent from Claude, Gemini, Codex, a browser button or the Android share menu.
// Nothing here is a copy of the owner's task list. Each pending item sits in KV until the app files or dismisses it.
//   POST /add        {title, details?, subtasks?[], due?, source?, id?}  (due = YYYY-MM-DD)      add one (id = optional "same task, don't repeat me" key)
//   GET  /list                                                           everything waiting
//   POST /ack        {ids:[...]}                                         delete items the app has dealt with
//   POST /mcp/<key>  JSON-RPC (Model Context Protocol), one tool: add_task
//   POST /lines      the AI Tracker's list, one line per project (format "phone-lines/1", owned by the Tracker's BUILD-CONTRACT.md)
//                    needs its own key, which can do nothing else; only that key's SHA-256 is held here (Worker secret LINES_KEY_SHA256)
//   GET  /lines                                                          the lines, with what was ticked today and the owner's order
//   POST /lines/state {ticks:{key:{t,d,at}}, order:{k:[],at}}            what one device ticked or reordered; the newest of each wins
// Every other call needs the secret key (Authorization: Bearer <key>, or X-Key). The key is the Worker secret INBOX_KEY.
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
/* ---- AI TASKS: one line per project from the AI Tracker. Kept in two records of their own ("lines", "lstate"), never among the inbox items ("i:..."). */
const LINE_MAX = 100, PROJ_MAX = 200;
const isoOk = (x) => typeof x === 'string' && /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(x) && !isNaN(Date.parse(x));
const dayOk = (x) => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x);
const oneLine = (x, n) => clip(x, 2000).replace(/\s+/g, ' ').trim().slice(0, n);
const keyOf = (x) => (typeof x === 'string' ? x.trim().slice(0, 200) : '');
async function sha256(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
/* the whole list from one machine replaces its last one; a project it could not read keeps its old line and its old date */
async function linesPut(env, b) {
  if (!b || typeof b !== 'object' || b.spec !== 'phone-lines/1') return { error: 'unknown spec', status: 400 };
  const machine = oneLine(b.machine, 80);
  if (!machine || !isoOk(b.collected_at) || !Array.isArray(b.projects) || (b.unreadable !== undefined && !Array.isArray(b.unreadable))) return { error: 'machine, collected_at and projects are needed', status: 400 };
  if (b.projects.length > PROJ_MAX) return { error: 'too many projects', status: 400 };
  if (Date.parse(b.collected_at) > Date.now() + 86400000) return { error: 'collected_at is in the future', status: 400 };
  const all = (await env.INBOX.get('lines', 'json')) || { machines: {} };
  const old = Object.prototype.hasOwnProperty.call(all.machines, machine) ? all.machines[machine] : null;
  if (old && Date.parse(b.collected_at) < Date.parse(old.collected_at)) return { ok: true, ignored: 'older than the list held' };
  const out = [], have = new Set();
  for (const p of b.projects) {
    const key = keyOf(p && p.key); if (!key) return { error: 'a project has no key', status: 400 };
    if (have.has(key)) continue; have.add(key);
    out.push({ key, title: oneLine(p.title, 80) || key, line: p.line == null ? null : (oneLine(p.line, LINE_MAX) || null), updated: isoOk(p.updated) ? p.updated : '', seen: b.collected_at });
  }
  let kept = 0;
  for (const u of (b.unreadable || []).slice(0, PROJ_MAX)) { const k = keyOf(u); if (!k || have.has(k)) continue; have.add(k); const o = old && old.projects.find(x => x.key === k); if (o) { out.push(o); kept++; } }
  all.machines[machine] = { collected_at: b.collected_at, projects: out };
  await env.INBOX.put('lines', JSON.stringify(all));
  return { ok: true, projects: out.length, lines: out.filter(x => x.line).length, kept };
}
async function linesGet(env) {
  const all = (await env.INBOX.get('lines', 'json')) || { machines: {} }, m = new Map();
  for (const n of Object.keys(all.machines)) for (const p of all.machines[n].projects) { const o = m.get(p.key); if (!o || (p.updated || '') > (o.updated || '')) m.set(p.key, p); }
  const at = Object.keys(all.machines).map(n => all.machines[n].collected_at).sort().pop() || '';
  return { collected_at: at, projects: [...m.values()].filter(p => p.line), ...(await stateGet(env)) };
}
async function stateGet(env) { const s = (await env.INBOX.get('lstate', 'json')) || {}; return { ticks: s.ticks || {}, order: s.order || { k: [], at: '' } }; }
async function statePut(env, b) {
  if (!b || typeof b !== 'object') return { error: 'bad state', status: 400 };
  const s = await stateGet(env), before = JSON.stringify(s), ticks = new Map(Object.entries(s.ticks)), soon = new Date(Date.now() + 86400000).toISOString();
  for (const [k0, t] of Object.entries(b.ticks && typeof b.ticks === 'object' ? b.ticks : {}).slice(0, PROJ_MAX)) {
    const k = keyOf(k0); if (!k || !t || !isoOk(t.at) || t.at > soon || (t.d !== '' && !dayOk(t.d))) continue;
    const o = ticks.get(k); if (!o || t.at > o.at) ticks.set(k, { t: oneLine(t.t, LINE_MAX), d: t.d, at: t.at });
  }
  const cut = new Date(Date.now() - 3 * 86400000).toISOString();
  s.ticks = Object.fromEntries([...ticks].filter(([, t]) => t.at > cut)); // a tick only lasts the day
  const o = b.order;
  if (o && Array.isArray(o.k) && isoOk(o.at) && o.at <= soon && o.at > (s.order.at || '')) s.order = { k: o.k.map(keyOf).filter(Boolean).slice(0, PROJ_MAX), at: o.at };
  if (JSON.stringify(s) !== before) await env.INBOX.put('lstate', JSON.stringify(s));
  return s;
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
    if (p === '/lines' && req.method === 'POST') {
      if (!/^[0-9a-f]{64}$/.test(String(env.LINES_KEY_SHA256 || ''))) return json({ error: 'not set up' }, 503, h);
      if (!same(await sha256(bearer), env.LINES_KEY_SHA256)) return json({ error: 'wrong or missing key' }, 401, h);
      const raw = await req.text(); if (raw.length > 300000) return json({ error: 'too long' }, 413, h);
      let b; try { b = JSON.parse(raw); } catch (e) { return json({ error: 'bad json' }, 400, h); }
      const r = await linesPut(env, b); return json(r, r.status || 200, h);
    }
    if (!same(bearer, env.INBOX_KEY)) return json({ error: 'wrong or missing key' }, 401, h);
    if (p === '/add' && req.method === 'POST') {
      let b; try { b = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400, h); }
      const r = await add(env, b); return json(r, r.status || 200, h);
    }
    if (p === '/lines' && req.method === 'GET') return json(await linesGet(env), 200, h);
    if (p === '/lines/state' && req.method === 'POST') {
      let b; try { b = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400, h); }
      const r = await statePut(env, b); return json(r, r.status || 200, h);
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
