import {spawnSync} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {parse} from 'yaml';

const {steps} = parse(readFileSync('.github/workflows/checks.yml', 'utf8')).jobs.review;
const {run: script} = steps.find(({name}) => name === 'Every reviewer in REVIEW.md has its rubric');

const sound = `# How to review a change

### A heading before the reviewers names none

## Reviewers

### tests
- rubric: \`tests.md\`
- asks: what a test is for

### voice
- rubric: \`voice.md\`
- asks: how the prose reads
`;

const folders = [];
afterEach(() => folders.splice(0).forEach(folder => rmSync(folder, {recursive: true})));

const rubrics = {'tests.md': '', 'voice.md': ''};

/**
 * @param {Record<string, string>} files
 */
const passesWith = files => {
  const folder = mkdtempSync(join(tmpdir(), 'reviewer-rubrics-'));
  folders.push(folder);
  Object.entries(files).forEach(([name, words]) => writeFileSync(join(folder, name), words));
  return spawnSync('bash', ['-eo', 'pipefail', '-c', script], {cwd: folder}).status === 0;
};

/**
 * @param {string} review
 */
const passes = review => passesWith({...rubrics, 'REVIEW.md': review});

describe('the reviewers REVIEW.md lists', () => {
  test('should pass when each has a rubric that is there', () => {
    expect(passes(sound)).toBe(true);
  });

  test('should refuse a reviewer whose rubric is gone', () => {
    expect(passes(sound.replace('voice.md', 'gone.md'))).toBe(false);
  });

  test('should refuse a reviewer with no rubric line', () => {
    expect(passes(sound.replace('- rubric: `voice.md`\n', ''))).toBe(false);
  });

  test('should refuse a rubric line written another way', () => {
    expect(passes(sound.replace('`voice.md`', 'voice.md'))).toBe(false);
  });

  test('should refuse a list under another heading', () => {
    expect(passes(sound.replace('## Reviewers', '## Readers'))).toBe(false);
  });

  test('should refuse a REVIEW.md that lists nobody', () => {
    expect(passes('# How to review a change\n\n## Reviewers\n')).toBe(false);
  });

  test('should refuse a pull request with no REVIEW.md', () => {
    expect(passesWith(rubrics)).toBe(false);
  });
});
