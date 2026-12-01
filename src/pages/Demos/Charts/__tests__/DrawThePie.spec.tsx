import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {chartPageAt} from '@pages/Demos/__test_support';
import {drawThePie} from '@pages/Demos/Charts/__test_support';
import {repository} from '@navigation';

const thePiePage = chartPageAt('draw-the-chart', '?demos-builds=pie');

describe('drawing the pie', () => {
  test('should open the part with the need the pie answers', async () => {
    render(<TestApp at={thePiePage}/>);

    expect(await drawThePie.opening()).toHaveTextContent(
      /^The trader can see who owns the session, so that the whole pot reads in one circle\.$/);
  });

  test('should name the drawing by its size', async () => {
    render(<TestApp at={thePiePage}/>);

    expect(await drawThePie.drawingCaption()).toHaveTextContent(/^The drawing · 120 across$/);
  });

  test('should list what each of the four buckets bought and sold beside the buttons', async () => {
    render(<TestApp at={thePiePage}/>);

    expect(await drawThePie.listed()).toHaveTextContent(/^bought, sold: 6 3 \| 2 5 \| 8 2 \| 3 4$/);
  });

  test('should say over the drawing what share of the total was bought, and how much', async () => {
    render(<TestApp at={thePiePage}/>);

    expect(await drawThePie.bought()).toHaveTextContent(/^58% bought, 19 bitcoin$/);
  });

  test('should say under the drawing what share of the total was sold, and how much', async () => {
    render(<TestApp at={thePiePage}/>);

    expect(await drawThePie.sold()).toHaveTextContent(/^42% sold, 14 bitcoin$/);
  });

  test('should say how far round the turn the bought wedge reaches', async () => {
    render(<TestApp at={thePiePage}/>);

    expect(await drawThePie.result()).toHaveTextContent(
      /^Bought is 19 of the 33 bitcoin traded, so its wedge is 207\.3 degrees of the turn\.$/);
  });

  test('should recut the circle once the next bucket sells more than it buys', async () => {
    render(<TestApp at={thePiePage}/>);

    await drawThePie.addTheNextBucket();

    expect(await drawThePie.result()).toHaveTextContent(
      /^Bought is 21 of the 44 bitcoin traded, so its wedge is 171\.8 degrees of the turn\.$/);
  });

  test('should push the bought wedge out along its own middle, in the HTML listing', async () => {
    render(<TestApp at={thePiePage}/>);

    expect(await drawThePie.htmlListing()).toHaveTextContent('--explode-x: 3.9px; --explode-y: 0.9px;');
  });

  test('should swing the bought wedge’s second half disc in by what it reaches past half a turn, in the HTML listing', async () => {
    render(<TestApp at={thePiePage}/>);

    expect(await drawThePie.htmlListing()).toHaveTextContent(
      'viewBox="-56 -56 56 112"> <path class="half" d="…" style="--swing: 27.3deg;"/>');
  });

  test('should start the sold wedge where bought ends, in the HTML listing', async () => {
    render(<TestApp at={thePiePage}/>);

    expect(await drawThePie.htmlListing()).toHaveTextContent('--turn: 207.3deg;');
  });

  test('should start the sold wedge where the recut bought ends once the next bucket is added, in the HTML listing', async () => {
    render(<TestApp at={thePiePage}/>);

    await drawThePie.addTheNextBucket();

    expect(await drawThePie.htmlListing()).toHaveTextContent('--turn: 171.8deg;');
  });

  test('should link the working code on the site', async () => {
    render(<TestApp at={thePiePage}/>);

    expect(await drawThePie.workingCode()).toEqual([
      ['Pie/pie-shapes.ts', repository.file('src/pages/Demos/Charts/Pie/pie-shapes.ts')],
      ['Pie/PieWedges.tsx', repository.file('src/pages/Demos/Charts/Pie/PieWedges.tsx')]
    ]);
  });
});
