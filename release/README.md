# The release channel — One For All Good

One command decides every release. Nothing reaches a live line any other way.

## What an agent runs instead of publishing

```sh
export GOOGLE_APPLICATION_CREDENTIALS=/home/sandbox/.vault/store-backend-firestore-service-credential-d263f9/password
node release/release.mjs publish --line preview:<channel> --agent "<your agent name>" --note "<what changed, one line>"
```

The live line is only ever published by the release owner after main approves:
`--line live`. A preview channel (`--line preview:drill`) is a test line: it has its own palette
baseline and its own URL, and it never touches one-for-all-good.web.app.

## What happens inside that command

1. **Lock** — a Firestore compare-and-set on `release_locks/store`. A second agent starting at the
   same moment is refused, naming who holds it and until when. `--wait 300` queues instead.
2. **Build** — the project build; `dist/` gets `release.json` with the release id, agent and commit.
3. **Security** — `python3 release/security/secgate.py all --program store --target . ...`.
   Exit 0 passes; exit 1 = blocking findings; exit 2 = could-not-run, which is also a refusal.
   There is no flag that skips it and a missing tool refuses the release.
4. **Tests** — the offline suites in `release/tests.json`. The live line refuses while any known
   failure is recorded; every line refuses on a new failure.
5. **Screenshots** — every changed page is rendered and saved under `release/out/shots/<release>/`.
6. **Palette** — the candidate is rendered and its painted colours are compared with the line's
   baseline (`release/palette/live.json`). Any difference refuses the release unless the owner passes
   `--allow-palette-change --reason "..."`, and then the change is written into the log.
7. **Agreed-decision register** — `release/register/agreed.json`. Every entry that has a check is
   verified against the candidate (route + selector, text, file or command). An item Ahmed and
   Instinct agreed on that is missing from the candidate refuses the release and is named.
8. **Publish** — `firebase hosting:channel:deploy` (preview) or `firebase deploy` (live).
9. **Verify served** — the URL is fetched and `release.json` must carry this release id.
10. **Log** — the record goes to Firestore `release_log`, to `release/log/releases.jsonl`, to
    `RELEASES.md`, and to the log page.

`release/out/artifacts/<id>.tgz` keeps the exact files of every published release, which is what
`node release/release.mjs rollback --line preview:<channel> --to <id>` restores.

## The direct path is refused

`firebase.json` runs `release/predeploy-guard.mjs` as `hosting.predeploy`. A plain
`firebase deploy --only hosting` in this repo stops there:

```
[release-guard] DEPLOY REFUSED: no gate stamp at release/out/gate-current.json
Error: hosting predeploy error: Command terminated with non-zero exit code 1
```

The stamp only exists after a gate run, is tied to the dist hash, and expires in 30 minutes. A
publish that bypasses the guard is still caught by `node release/release.mjs verify-live`, which
lists Firebase's own release history next to the log.

## Exit codes

| code | meaning |
|------|---------|
| 0 | released (or gate passed) |
| 2 | refused by the gate — build, security, tests, palette or register |
| 3 | refused by the lock |
| 4 | deploy failed |
| 5 | rollback did not restore the expected build |

## Files

- `release/register/agreed.json` — every agreed decision with how it is checked.
- `release/tests.json` — which suites run, which need an emulator, recorded known failures.
- `release/palette/live.json` — the live line's rendered palette baseline.
- `release/security/` — the security section (owned by the security agent; the gate only reads it).
