#!/usr/bin/env node
// Runs before any Firebase Hosting deploy (wired as hosting.predeploy in firebase.json).
// A deploy that did not come through release/release.mjs has no valid gate stamp and is refused here.
import fs from 'node:fs';
import crypto from 'node:crypto';

const target = process.env.RELEASE_TARGET || 'app';
const fail = (why) => {
  console.error('\n[release-guard] DEPLOY REFUSED: ' + why);
  console.error('[release-guard] Nothing was uploaded. Publish through the single release channel instead:');
  console.error('[release-guard]   node release/release.mjs publish --line preview:<channel> --agent <your name> --note "<what changed>"');
  console.error('[release-guard] The live line is published only by the release owner after main approves.\n');
  process.exit(1);
};

function hashDir(dir) {
  const h = crypto.createHash('sha256');
  const walk = (d) => {
    for (const name of fs.readdirSync(d).sort()) {
      const p = d + '/' + name;
      const st = fs.statSync(p);
      if (st.isDirectory()) walk(p);
      else { h.update(p.slice(dir.length + 1)); h.update(fs.readFileSync(p)); }
    }
  };
  walk(dir);
  return h.digest('hex');
}

const stampPath = 'release/out/gate-current.json';
if (!fs.existsSync(stampPath)) fail('no gate stamp at ' + stampPath + ' — the pre-flight gate has not run in this workspace.');
const stamp = JSON.parse(fs.readFileSync(stampPath, 'utf8'));
if (new Date(stamp.expires_at).getTime() < Date.now()) fail('the gate stamp expired at ' + stamp.expires_at + ' — re-run the gate.');

if (target === 'log') {
  if (!stamp.allow_log) fail('this stamp does not allow a release-log publish.');
  console.error('[release-guard] release-log publish allowed under stamp ' + stamp.id);
  process.exit(0);
}
if (target === 'rollback') {
  const tok = process.env.RELEASE_ROLLBACK_TOKEN || '';
  if (!/^rel-/.test(tok)) fail('a rollback must run through release/release.mjs rollback.');
  console.error('[release-guard] rollback allowed to ' + tok);
  process.exit(0);
}
if (process.env.RELEASE_GUARD_TOKEN !== stamp.id) fail('the gate token is missing or does not match the stamp (' + stamp.id + ').');
if (!fs.existsSync('dist')) fail('no dist directory.');
const h = hashDir('dist');
if (h !== stamp.dist_hash) fail('dist has changed since the gate ran (stamp ' + stamp.dist_hash.slice(0, 12) + ', now ' + h.slice(0, 12) + '). Re-run the gate on these files.');
console.error('[release-guard] gate stamp ' + stamp.id + ' valid for this dist (' + h.slice(0, 12) + ')');
