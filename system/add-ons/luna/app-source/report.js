'use strict';
// Send to the developer: the app's logs become an issue on this app's own
// GitHub Issues page (github.com/rmach89/luna-batocera-hippos), with no GitHub
// account needed.
//
// They go to the small relay all of rmach89's apps share (source:
// github.com/rmach89/ps5bato, relay/worker.js), which holds the GitHub key and
// opens the issue. Issues are public, so logins, tokens, names, email, IP and
// MAC addresses are blanked first, and the person reads everything before it
// is sent. Nothing is ever sent without them pressing Send.
//
// Plain Node (no Electron), so tests/test_report.js runs it against the real
// relay. main.js shows it: Settings > Help and maintenance > Send to the
// developer.

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const RELAY = 'https://ps5bato-log-relay.rmachnowski2000.workers.dev/';
const SHORT_NAME = 'amazon-luna';           // its /amazon-luna/ready address on the relay
const MAX_LOGS = 6;                         // the relay takes six logs
const MAX_TOTAL = 55000;                    // and about this many characters in all

let VERSION = '';
try { VERSION = require('./package.json').version; } catch (e) { VERSION = ''; }

function headers() {
  return { 'X-Amazon-Luna': 'log-1', 'User-Agent': `amazon-luna-batocera/${VERSION}` };
}
function relay() {
  const a = process.env.LUNA_LOG_RELAY || RELAY;
  return a.endsWith('/') ? a : a + '/';
}

// ---- blanking private details --------------------------------------------------------

// The names logs can carry: the app writes a person's Xbox / Amazon name in a
// few of its lines (and profiles have names). Each becomes [name] (longest
// first, so "Ann Lee" goes before "Ann").
const NAME_RES = [/signed in: (.+?) \(/g, /gamerpic saved for (.+?) \(/g, /profile: (.+?) \(/g, /first profile: (.+)$/gm,
  /profiles: (?:added|removed) (.+)$/gm, /^\S+ (.+?) has a profile already/gm, /settings saved for (.+?):/g];

function privateWords(texts, profileNames) {
  const words = new Set();
  for (const n of profileNames || []) if (n && String(n).trim().length >= 2) words.add(String(n).trim());
  for (const t of texts || []) {
    if (!t) continue;
    for (const re of NAME_RES) {
      for (const m of t.matchAll(re)) {
        const n = m[1].trim();
        if (n.length >= 2 && n !== 'none' && n !== '?' && !/^p\d+$/.test(n)) words.add(n);
      }
    }
  }
  // this computer's own user name, when it's in a path
  try { const u = os.userInfo().username; if (u && u.length >= 3 && u !== 'root') words.add(u); } catch (e) { /* none */ }
  return [...words].sort((a, b) => b.length - a.length).map(w => [w, '[name]']);
}

function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

// an IP address, but not a version number (v1.2.3.4, version 2.0.5.0,
// Chrome/120.0.6099.71) or a number that can't be one
function address(ip, offset, whole) {
  const before = whole.slice(Math.max(0, offset - 12), offset);
  if (ip === '127.0.0.1' || ip.startsWith('0.') || ip.split('.').some(x => Number(x) > 255) ||
      /(?:\bv|version\W{0,3}|[A-Za-z]\/)$/i.test(before)) return ip;
  return '[address]';
}

function hidePrivate(text, words) {
  let t = String(text == null ? '' : text);
  for (const [word, label] of words || []) {
    t = t.replace(new RegExp('(?<![\\w])' + escapeRe(word) + '(?![\\w])', 'gi'), label);
  }
  // logins and tokens: header and key = value forms, and in addresses
  t = t.replace(/(XBL3\.0 x=|Bearer\s+|Basic\s+)[^\s"',]+/gi, '$1[hidden]');
  t = t.replace(/((?:token|password|passwd|secret|api_?key|authorization|cookie|session[-_]?(?:id|token)|x-amz-[a-z-]+|access[-_]?key|credential)s?["']?\s*[=:]\s*)[^\n]+/gi, '$1[hidden]');
  t = t.replace(/([?&;](?:code|token|access_token|id_token|refresh_token|auth|key|sig|signature|session(?:id)?|state|openid\.[a-z_.]+)=)[^&\s"'#]+/gi, '$1[hidden]');
  // Xbox user IDs
  t = t.replace(/\b2\d{15}\b/g, '[xuid]');
  // email, then IP and MAC addresses (version numbers stay)
  t = t.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[email]');
  t = t.replace(/(?<![\w.])(?:\d{1,3}\.){3}\d{1,3}(?![\w.]*\d)/g, (ip, off, whole) => address(ip, off, whole));
  t = t.replace(/\b(?:[0-9a-fA-F]{2}[:-]){5}[0-9a-fA-F]{2}\b/g, '[address]');
  t = t.replace(/(\bmac\b[^\n:=]{0,20}[:=]\s*)(?:0x)?[0-9a-f]{12}\b/gi, '$1[address]');
  t = t.replace(/(?<![\w:])(?:[0-9a-fA-F]{1,4}:){4,7}(?::?[0-9a-fA-F]{1,4})\b/g, '[address]');
  // the short IPv6 form (fe80::1c2b:3a, ::1): hex groups with a "::" in them
  t = t.replace(/(?<![\w:.])(?=[0-9a-fA-F:]*::)[0-9a-fA-F]{0,4}(?::{1,2}[0-9a-fA-F]{1,4}){1,7}:{0,2}(?![\w:])/g, '[address]');
  t = t.replace(/(\/home\/)[^/\s"']+/g, '$1[user]');
  return t;
}

// ---- what is sent ----------------------------------------------------------------------

// the end of a log (where the problem usually is), as text
function tail(file, limit) {
  const st = fs.statSync(file);
  const n = Math.min(st.size, limit);
  const fd = fs.openSync(file, 'r');
  const b = Buffer.alloc(n);
  try { fs.readSync(fd, b, 0, n, st.size - n); } finally { fs.closeSync(fd); }
  let text = b.toString('utf8');
  // printable only (colour codes and the like go)
  text = text.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').replace(/[^\n\t\P{C}]/gu, '');
  return st.size <= limit ? text : '[earlier lines left out]\n' + text.split('\n').slice(1).join('\n');
}

function readFirstLine(file) {
  try { return fs.readFileSync(file, 'utf8').trim().split('\n')[0]; } catch (e) { return ''; }
}

// The computer: system version, CPU, graphics, memory, and the app's version
// (extra: lines main.js knows, such as the browser engine and its GPU)
function systemInfo(extra) {
  const lines = [`Amazon Luna for Batocera and HippOS ${VERSION}`];
  const hippos = readFirstLine(process.env.LUNA_HIPPOS_VERSION || '/usr/share/hippos/version');
  const bato = readFirstLine(process.env.LUNA_BATOCERA_VERSION || '/usr/share/batocera/batocera.version');
  let system = hippos ? `HippOS ${hippos}` : bato ? `Batocera ${bato}` : '';
  if (!system) {
    try {
      const m = /^PRETTY_NAME="?([^"\n]+)/m.exec(fs.readFileSync('/etc/os-release', 'utf8'));
      system = m ? m[1] : '';
    } catch (e) { system = ''; }
  }
  lines.push(`System: ${system || 'unknown'} (Linux ${os.release()}, ${os.arch()})`);
  const cpus = os.cpus() || [];
  let cpu = cpus.length ? cpus[0].model.trim() : '';
  if (!cpu || cpu === 'unknown') {
    try {
      const c = fs.readFileSync('/proc/cpuinfo', 'utf8');
      const m = /(?:model name|Hardware|Model)\s*:\s*(.+)/.exec(c);
      cpu = m ? m[1].trim() : '';
    } catch (e) { cpu = ''; }
  }
  lines.push(`CPU: ${cpu || 'unknown'} (${cpus.length} cores)`);
  lines.push(`Memory: ${Math.round(os.totalmem() / 1048576)} MB`);
  try {
    const out = execFileSync('lspci', ['-mm'], { encoding: 'utf8', timeout: 10000, stdio: ['ignore', 'pipe', 'ignore'] });
    for (const ln of out.split('\n')) {
      if (/"(VGA|3D|Display)/.test(ln)) lines.push('Graphics: ' + ln.split('" "').slice(2).join(' ').replace(/"/g, '').trim());
    }
  } catch (e) { /* no lspci (most ARM handhelds): the engine's GPU line below says it */ }
  for (const l of extra || []) if (l) lines.push(l);
  return lines.join('\n');
}

// The app's logs, the launcher's log (the "game" log here: what happened when
// it was started from EmulationStation), its install and update logs, and
// Batocera's es_launch logs; the end of each, private details blanked.
// opts: { logsDir, profileNames, extra }
function collect(opts) {
  const dir = (opts && opts.logsDir) || '/userdata/system/logs';
  const wanted = [
    ['luna-app.log', 18000],
    ['luna.log', 8000],
    ['luna-install.log', 5000],
    ['luna-update.log', 3000],
    ['es_launch_stderr.log', 6000],
    ['es_launch_stdout.log', 6000],
  ];
  const raw = [];
  for (const [name, limit] of wanted) {
    const f = path.join(dir, name);
    let text = '';
    try { if (fs.statSync(f).isFile()) text = tail(f, limit); } catch (e) { text = ''; }
    if (text.trim()) raw.push({ name, text });
  }
  const words = privateWords(raw.map(l => l.text), opts && opts.profileNames);
  const logs = raw.slice(0, MAX_LOGS).map(l => ({ name: l.name, text: hidePrivate(l.text, words) }));
  return { system: hidePrivate(systemInfo(opts && opts.extra), words), logs, words };
}

// Exactly what is sent (preview() shows this same data): within six logs and
// about 55,000 characters in all, the longest logs shortened first (from the top)
function message(summary, what, report) {
  const words = report.words || [];
  const data = {
    summary: hidePrivate(String(summary || '').trim(), words).replace(/\s+/g, ' ').slice(0, 80),
    what: hidePrivate(String(what || '').trim(), words).slice(0, 2000),
    system: report.system,
    logs: report.logs.slice(0, MAX_LOGS).map(l => ({ name: l.name, text: l.text })),
  };
  const size = () => data.summary.length + data.what.length + data.system.length +
    data.logs.reduce((n, l) => n + l.name.length + l.text.length, 0);
  while (size() > MAX_TOTAL) {
    const big = data.logs.reduce((a, b) => (b.text.length > a.text.length ? b : a));
    const cut = Math.min(big.text.length, size() - MAX_TOTAL + 200);
    const rest = big.text.slice(cut);
    big.text = '[earlier lines left out]\n' + rest.slice(rest.indexOf('\n') + 1);
    if (cut <= 0) break;
  }
  return data;
}

function preview(data) {
  const parts = [`Title: [Log] ${data.summary}`, '', 'What happened:', data.what || '(nothing written)', '',
    'This computer:', data.system];
  for (const l of data.logs) parts.push('', `===== ${l.name} =====`, l.text);
  return parts.join('\n');
}

// ---- the relay ---------------------------------------------------------------------------

// Does the relay take this app's logs? Asked first, so nobody writes a report
// that can't be sent. Throws when there's no connection.
async function ready(timeout) {
  let r;
  try {
    r = await fetch(relay() + SHORT_NAME + '/ready', { headers: headers(), signal: AbortSignal.timeout(timeout || 15000) });
  } catch (e) {
    throw new Error("Can't reach the internet. Check the connection and try again.");
  }
  if (!r.ok) return false;
  try { return (await r.json()).ready === true; } catch (e) { return false; }   // a relay from before this app was added
}

// Send message() data; the new issue's { number, url }. Throws with the
// relay's own error message when it says no.
async function send(data, timeout) {
  let r;
  try {
    r = await fetch(relay(), { method: 'POST', body: JSON.stringify(data),
      headers: Object.assign({ 'Content-Type': 'application/json' }, headers()), signal: AbortSignal.timeout(timeout || 60000) });
  } catch (e) {
    throw new Error('The log could not be sent. Check the internet connection.');
  }
  const text = await r.text().catch(() => '');
  let ans = null;
  try { ans = JSON.parse(text); } catch (e) { ans = null; }
  if (!r.ok) throw new Error((ans && typeof ans.error === 'string' && ans.error) || `The log was not taken (error ${r.status}).`);
  const number = ans && Number(ans.number);
  if (!number || typeof ans.url !== 'string') throw new Error("The log service gave an answer that couldn't be read.");
  return { number, url: ans.url };
}

module.exports = { RELAY, SHORT_NAME, MAX_LOGS, MAX_TOTAL, headers, relay, privateWords, hidePrivate, tail, systemInfo, collect, message, preview, ready, send };
