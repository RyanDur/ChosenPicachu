import {spawnSync} from 'node:child_process';
import {chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {delimiter, join} from 'node:path';
import {parse} from 'yaml';

const {steps} = parse(readFileSync('.github/workflows/checks.yml', 'utf8')).jobs.review;
const {run: script} = steps.find(({name}) => name === 'Every comment the review posted is on its list');

const began = '2026-12-27T03:53:10Z';
const later = '2026-12-27T03:55:52Z';
const earlier = '2026-12-27T03:40:00Z';

const reviewComment = {id: 1, user: {login: 'github-actions[bot]'}, created_at: later};
const byCopilot = {...reviewComment, id: 2, user: {login: 'Copilot'}};
const reply = {...reviewComment, id: 3, in_reply_to_id: 1};
const earlierReviewComment = {...reviewComment, id: 4, created_at: earlier};

const standIns = {
  gh: `#!/usr/bin/env bash
echo asked >> "$STAND_INS/asked"
if [ "$(grep -c . "$STAND_INS/asked")" -le "$REFUSALS" ]; then exit 1; fi
while [ "$1" != -q ]; do shift; done
jq -r "$2" "$STAND_INS/comments.json"
`,
  sleep: '#!/usr/bin/env bash\n'
};

const folders = [];
afterEach(() => folders.splice(0).forEach(folder => rmSync(folder, {recursive: true})));

/**
 * @param {{posted: object[], answer?: string, listed?: number, refusals?: number}} review
 */
const checked = ({posted, listed = 0, answer = JSON.stringify({findings: Array(listed).fill({})}), refusals = 0}) => {
  const folder = mkdtempSync(join(tmpdir(), 'review-list-'));
  folders.push(folder);
  Object.entries(standIns).forEach(([name, standIn]) => {
    writeFileSync(join(folder, name), standIn);
    chmodSync(join(folder, name), 0o755);
  });
  writeFileSync(join(folder, 'comments.json'), JSON.stringify(posted));
  writeFileSync(join(folder, 'summary'), '');
  const {status} = spawnSync('bash', ['-eo', 'pipefail', '-c', script], {
    encoding: 'utf8',
    env: {
      PATH: [folder, process.env.PATH].join(delimiter), STAND_INS: folder, REFUSALS: `${refusals}`,
      GITHUB_REPOSITORY: 'RyanDur/ChosenPicachu', GITHUB_STEP_SUMMARY: join(folder, 'summary'),
      REVIEW_PULL: '3', REVIEW_BEGAN: began, REVIEW_FINDINGS: answer
    }
  });
  return {passed: status === 0, summary: readFileSync(join(folder, 'summary'), 'utf8').trim()};
};

describe('the review\'s list beside the comments it posted', () => {
  test('should refuse a review that posted a comment and listed nothing', () => {
    expect(checked({posted: [reviewComment]}))
      .toEqual({passed: false, summary: 'Comments posted by the review: 1. Findings on its list: 0.'});
  });

  test('should refuse a review that gave no answer, even when it posted nothing', () => {
    expect(checked({posted: [], answer: ''})).toEqual({passed: false, summary: 'The review gave no list of findings'});
  });

  test('should refuse a review that answered without findings, even when it posted nothing', () => {
    expect(checked({posted: [], answer: '{}'})).toEqual({passed: false, summary: 'The review gave no list of findings'});
  });

  test('should refuse a review that answered in words, not a list, even when it posted nothing', () => {
    expect(checked({posted: [], answer: 'No findings.'})).toEqual({passed: false, summary: 'The review gave no list of findings'});
  });

  test('should refuse a review that posted more comments than it listed', () => {
    expect(checked({posted: [reviewComment, {...reviewComment, id: 5}], listed: 1}).passed).toBe(false);
  });

  test('should pass a review that listed what it posted', () => {
    expect(checked({posted: [reviewComment], listed: 1}).passed).toBe(true);
  });

  test('should pass a review that listed more than it posted', () => {
    expect(checked({posted: [reviewComment], listed: 2}).passed).toBe(true);
  });

  test('should pass a review that posted nothing and listed nothing', () => {
    expect(checked({posted: []}).passed).toBe(true);
  });

  test('should count no comment by another reviewer, no reply and none from an earlier review', () => {
    expect(checked({posted: [byCopilot, reply, earlierReviewComment]}).passed).toBe(true);
  });

  test('should ask GitHub again when it does not answer', () => {
    expect(checked({posted: [reviewComment], listed: 1, refusals: 4}).passed).toBe(true);
  });

  test('should fail when GitHub never answers', () => {
    expect(checked({posted: [], refusals: 5}))
      .toEqual({passed: false, summary: 'GitHub did not answer how many comments the review posted'});
  });
});
