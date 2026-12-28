import {spawnSync} from 'node:child_process';
import {chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {delimiter, join} from 'node:path';
import {parse} from 'yaml';

/** @typedef {{name: string, conclusion: string}} Step */
/** @typedef {{databaseId: number, status: string, conclusion: string, startedAt: string, steps: Step[]}} Review */

const jobsOf = workflow => parse(readFileSync(`.github/workflows/${workflow}`, 'utf8')).jobs;
const {resolve, rerun} = jobsOf('discuss.yml');
const givesTheVerdict = jobsOf('checks.yml').review.steps.find(({run}) => run?.includes('report.mjs')).name;
const scriptOf = job => job.steps.find(({run}) => run).run;

const resolvedAt = '2026-12-20T09:04:49Z';
const before = '2026-12-20T09:04:20Z';
const after = '2026-12-20T09:04:56Z';

const standIns = {
  gh: `#!/usr/bin/env bash
case "$*" in
  *resolveReviewThread*) echo "$*" >> "$STAND_INS/resolved"; exit 0;;
  'api graphql'*) cat "$STAND_INS/threads.json"; exit 0;;
  'run rerun'*) echo "$4" >> "$STAND_INS/rerun"; exit 0;;
  'run list'*) from=runs.json;;
  'run view'*) from=run.json;;
  *) from=pull.json;;
esac
while [ "$1" != -q ]; do shift; done
jq -r "$2" "$STAND_INS/$from"
`,
  sleep: `#!/usr/bin/env bash
echo "$1" >> "$STAND_INS/waited"
cp "$STAND_INS/ended.json" "$STAND_INS/run.json"
`
};

const folders = [];
afterEach(() => folders.splice(0).forEach(folder => rmSync(folder, {recursive: true})));

/**
 * @param {object} job
 * @param {Record<string, unknown>} answers
 * @param {Record<string, string>} env
 */
const runs = (job, answers, env) => {
  const folder = mkdtempSync(join(tmpdir(), 'discuss-'));
  folders.push(folder);
  Object.entries(standIns).forEach(([name, script]) => {
    writeFileSync(join(folder, name), script);
    chmodSync(join(folder, name), 0o755);
  });
  Object.entries(answers).forEach(([name, answer]) => writeFileSync(join(folder, name), JSON.stringify(answer)));
  const {status, stderr} = spawnSync('bash', ['-eo', 'pipefail', '-c', scriptOf(job)], {
    encoding: 'utf8',
    env: {
      PATH: [folder, process.env.PATH].join(delimiter), STAND_INS: folder, RUNNER_TEMP: folder,
      GITHUB_OUTPUT: join(folder, 'output'), GITHUB_STEP_SUMMARY: join(folder, 'summary'),
      GITHUB_REPOSITORY: 'RyanDur/ChosenPicachu', PULL: '3', ...env
    }
  });
  expect({status, stderr}).toEqual({status: 0, stderr: ''});
  return name => existsSync(join(folder, name)) ? readFileSync(join(folder, name), 'utf8').trim() : '';
};

/** @type {(startedAt: string) => Review} */
const underWay = startedAt => ({databaseId: 7, status: 'in_progress', conclusion: '', startedAt, steps: []});
/** @type {(startedAt: string) => Review} */
const failed = startedAt => ({
  databaseId: 7, status: 'completed', conclusion: 'failure', startedAt,
  steps: [{name: givesTheVerdict, conclusion: 'failure'}]
});
/** @type {(startedAt: string) => Review} */
const broken = startedAt => ({
  ...failed(startedAt), steps: [{name: 'Install', conclusion: 'failure'}, {name: givesTheVerdict, conclusion: 'skipped'}]
});

/** @type {(review: Review) => object} */
const runWith = review => ({status: review.status, jobs: [{name: 'review', ...review}]});

/**
 * @param {Review} review
 * @param {Review} onceEnded
 */
const discussing = (review, onceEnded = failed(review.startedAt)) => {
  const said = runs(rerun, {
    'runs.json': [{databaseId: 1}],
    'run.json': runWith(review),
    'ended.json': runWith(onceEnded),
    'pull.json': {state: 'open', head: {sha: 'abc'}}
  }, {RESOLVED_AT: resolvedAt});
  return {rerun: said('rerun'), waited: said('waited'), summary: said('summary')};
};

describe('resolving a thread the reviewer agrees on', () => {
  test('should resolve the thread that starts with the comment, and say when', () => {
    const threads = [{id: 'another', first: {nodes: [{databaseId: 11}]}}, {id: 'agreed', first: {nodes: [{databaseId: 12}]}}];

    const said = runs(resolve, {
      'threads.json': {data: {repository: {pullRequest: {reviewThreads: {nodes: threads}}}}}
    }, {FIRST: '12'});

    expect(said('resolved')).toContain('id=agreed');
    expect(said('output')).toMatch(/^at=\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
  });
});

describe('rerunning the review once a thread is resolved', () => {
  test('should rerun a review that started before the thread was resolved, once the run ends', () => {
    expect(discussing(underWay(before)).rerun).toBe('7');
  });

  test('should rerun a review that failed before the thread was resolved', () => {
    expect(discussing(failed(before)).rerun).toBe('7');
  });

  test('should rerun a review that started in the second the thread was resolved', () => {
    expect(discussing(underWay(resolvedAt)).rerun).toBe('7');
  });

  test('should leave a review under way that started after the thread was resolved, without waiting for the run', () => {
    const {rerun: asked, waited, summary} = discussing(underWay(after));

    expect(asked).toBe('');
    expect(waited).toBe('');
    expect(summary).toContain('started after the thread was resolved');
  });

  test('should leave a review that failed when it started after the thread was resolved', () => {
    expect(discussing(failed(after)).rerun).toBe('');
  });

  test('should rerun a review that broke before its verdict, whenever it started', () => {
    expect(discussing(broken(after)).rerun).toBe('7');
  });

  test('should rerun a review that broke before its verdict while it waited for the run to end', () => {
    expect(discussing(underWay(before), broken(after)).rerun).toBe('7');
  });

  test('should rerun a review that was cancelled, whenever it started', () => {
    expect(discussing({...failed(after), conclusion: 'cancelled'}).rerun).toBe('7');
  });

  test('should rerun a review that was cancelled while it waited for the run to end', () => {
    expect(discussing(underWay(before), {...failed(after), conclusion: 'cancelled'}).rerun).toBe('7');
  });

  test('should leave a review somebody reran while it waited for the run to end', () => {
    expect(discussing(underWay(before), {...failed(after), databaseId: 8}).rerun).toBe('');
  });

  test('should leave a review that has passed', () => {
    expect(discussing({...failed(before), conclusion: 'success'}).rerun).toBe('');
  });
});
