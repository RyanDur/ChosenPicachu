import {pageSends} from '../pageSends';

describe('the page controls’ sends', () => {
  test('a send whose reader leaves the form before it lands asks no control for the focus', () => {
    const onThePage = pageSends.reduce(pageSends.initial, pageSends.focused({control: 'page'}));
    const sent = pageSends.reduce(onThePage, pageSends.sent({move: 3}));

    const left = pageSends.reduce(sent, pageSends.left());

    expect(pageSends.refocuses(left, 'page', 4)).toBe(false);
  });

  test('a send whose reader tabs on before it lands asks the control the reader reached for the focus', () => {
    const onThePage = pageSends.reduce(pageSends.initial, pageSends.focused({control: 'page'}));
    const sent = pageSends.reduce(onThePage, pageSends.sent({move: 3}));
    const leftThePage = pageSends.reduce(sent, pageSends.left());

    const onPerPage = pageSends.reduce(leftThePage, pageSends.focused({control: 'size'}));

    expect(pageSends.refocuses(onPerPage, 'size', 4)).toBe(true);
  });

  test('a send asks for the focus only on the move it was sent for', () => {
    const onThePage = pageSends.reduce(pageSends.initial, pageSends.focused({control: 'page'}));
    const sent = pageSends.reduce(onThePage, pageSends.sent({move: 3}));

    expect(pageSends.refocuses(sent, 'page', 5)).toBe(false);
  });
});
