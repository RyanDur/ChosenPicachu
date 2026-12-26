import {pageSends} from '../pageSends';

describe('the page controls’ sends', () => {
  test('a send whose reader leaves the form before it lands asks no control for the focus', () => {
    const onThePage = pageSends.reduce(pageSends.initial, pageSends.focused({control: 'page'}));
    const sent = pageSends.reduce(onThePage, pageSends.sent());

    const left = pageSends.reduce(sent, pageSends.left());

    expect(pageSends.refocuses(left, 'page')).toBe(false);
  });
});
