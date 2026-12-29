import {describe, expect, test} from 'vitest';
import {pageQuiet} from '../lighthouse/pageQuiet.mjs';

const loadWhere = happens => {
  const load = {asked: ['/index.html'], answered: ['/index.html']};
  const left = [...happens];
  return {load, wait: async () => left.shift()?.(load)};
};

const asksForAnother = ({asked, answered}) => {
  asked.push('/assets/late.js');
  answered.push('/assets/late.js');
};

describe('a page loaded to see which files it asks for', () => {
  test('should be quiet once a wait brings no new file', async () => {
    const {load, wait} = loadWhere([asksForAnother, asksForAnother]);
    expect(await pageQuiet.reached(load, wait)).toBe(true);
    expect(load.asked).toHaveLength(3);
  });

  test('should not be quiet when it still asks for files at the last wait', async () => {
    const {load, wait} = loadWhere(Array.from({length: 1000}, () => asksForAnother));
    expect(await pageQuiet.reached(load, wait)).toBe(false);
  });

  test('should hear what a slow file asks for once it arrives', async () => {
    const {load, wait} = loadWhere([
      ({asked}) => asked.push('/assets/slow.js'),
      () => {},
      ({answered}) => answered.push('/assets/slow.js'),
      asksForAnother
    ]);
    expect(await pageQuiet.reached(load, wait)).toBe(true);
    expect(load.asked).toContain('/assets/late.js');
  });

  test('should not be quiet when a file it asked for never arrives', async () => {
    const {load, wait} = loadWhere([({asked}) => asked.push('/assets/lost.js')]);
    expect(await pageQuiet.reached(load, wait)).toBe(false);
  });
});
