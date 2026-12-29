import {presentationSources} from '../presentationSources';

describe('the Presentation shelf’s sources', () => {
  test('should name each source once, by its address', () => {
    const addresses = Object.values(presentationSources).map(({address}) => address);

    expect(new Set(addresses).size).toBe(addresses.length);
  });
});
