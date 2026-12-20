import {spawnSync} from 'node:child_process';
import {chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {delimiter, join} from 'node:path';
import {parse} from 'yaml';

const {resolve, rerun} = parse(readFileSync('.github/workflows/discuss.yml', 'utf8')).jobs;
const rerunning = rerun.steps.find(({run}) => run).run;

const resolvedAt = '2026-12-20T09:04:49Z';
const before = '2026-12-20T09:04:20Z';
const after = '2026-12-20T09:04:56Z';

// gh answers from two files through the workflow's own jq queries, and a wait ends the run
const standIns = {
  gh: `#!/usr/bin/env bash
case "$1 $2" in
  'run rerun') echo "$4" >> "$STAND_INS/rerun"; exit 0;;
  'run list') from=runs.json;;
  'run view') from=run.json;;
  *) from=pull.json;;
esac
while [ "$1" != -q ]; do shift; done
jq -r "$2" "$STAND_INS/$from"
`,
  sleep: `#!/usr/bin/env bash
ended=$(jq '.status = "completed" | .jobs[0].status = "completed" | .jobs[0].conclusion = "failure"' "$STAND_INS/run.json")
echo "$ended" > "$STAND_INS/run.json"
`
};

const folders = [];
afterEach(() => folders.splice(0).forEach(folder => rmSync(folder, {recursive: true})));

/** @param {{status: string, review: {status: string, conclusion?: string, startedAt: string}}} run */
const rerunsWhen = ({status, review}) => {
  const folder = mkdtempSync(join(tmpdir(), 'discuss-'));
  folders.push(folder);
  Object.entries(standIns).forEach(([name, script]) => {
    writeFileSync(join(folder, name), script);
    chmodSync(join(folder, name), 0o755);
  });
  const files = {
    'runs.json': [{databaseId: 1}],
    'run.json': {status, jobs: [{name: 'review', databaseId: 7, ...review}]},
    'pull.json': {state: 'open', head: {sha: 'abc'}}
  };
  Object.entries(files).forEach(([name, told]) => writeFileSync(join(folder, name), JSON.stringify(told)));
  const summary = join(folder, 'summary');
  const {status: exit, stderr} = spawnSync('bash', ['-e', '-c', rerunning], {
    encoding: 'utf8',
    env: {
      PATH: [folder, process.env.PATH].join(delimiter), STAND_INS: folder, RUNNER_TEMP: folder,
      GITHUB_STEP_SUMMARY: summary, GITHUB_REPOSITORY: 'a/b', PULL: '3', RESOLVED_AT: resolvedAt
    }
  });
  expect({exit, stderr}).toEqual({exit: 0, stderr: ''});
  return {
    asked: existsSync(join(folder, 'rerun')) ? readFileSync(join(folder, 'rerun'), 'utf8').trim().split('\n') : [],
    summary: existsSync(summary) ? readFileSync(summary, 'utf8') : ''
  };
};

describe('rerunning the review once a thread is resolved', () => {
  test('should be told when the thread was resolved', () => {
    const {id, run} = resolve.steps.find(step => step.run);

    expect(rerun.env.RESOLVED_AT).toBe('${{ needs.resolve.outputs.at }}');
    expect(resolve.outputs.at).toBe(`\${{ steps.${id}.outputs.at }}`);
    expect(run.indexOf('resolveReviewThread')).toBeLessThan(run.indexOf('echo "at=$(date -u +%FT%TZ)" >> "$GITHUB_OUTPUT"'));
  });

  test('should rerun a review that started before the thread was resolved, once the run ends', () => {
    expect(rerunsWhen({status: 'in_progress', review: {status: 'in_progress', startedAt: before}}).asked)
      .toEqual(['7']);
  });

  test('should rerun a review that failed before the thread was resolved', () => {
    expect(rerunsWhen({status: 'completed', review: {status: 'completed', conclusion: 'failure', startedAt: before}}).asked)
      .toEqual(['7']);
  });

  test('should rerun a review that started in the second the thread was resolved', () => {
    expect(rerunsWhen({status: 'in_progress', review: {status: 'in_progress', startedAt: resolvedAt}}).asked)
      .toEqual(['7']);
  });

  test('should leave a review under way that started after the thread was resolved', () => {
    const {asked, summary} = rerunsWhen({status: 'in_progress', review: {status: 'in_progress', startedAt: after}});

    expect(asked).toEqual([]);
    expect(summary).toContain('started after the thread was resolved');
  });

  test('should leave a review that failed when it started after the thread was resolved', () => {
    expect(rerunsWhen({status: 'completed', review: {status: 'completed', conclusion: 'failure', startedAt: after}}).asked)
      .toEqual([]);
  });

  test('should leave a review that has passed', () => {
    expect(rerunsWhen({status: 'completed', review: {status: 'completed', conclusion: 'success', startedAt: before}}).asked)
      .toEqual([]);
  });
});
