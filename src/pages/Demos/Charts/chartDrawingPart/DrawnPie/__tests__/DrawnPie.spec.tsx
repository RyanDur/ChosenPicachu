import {render} from '@testing-library/react';
import {announcements} from '@__test_support/announcements';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {drawnPie} from '../__test_support/drawnPie';
import {repository} from '@navigation';

const piePage = demosAt('charts', '?demos-builds=pie');

describe('drawing the pie', () => {
  test('should keep what the script does out of what a screen reader announces', async () => {
    render(<TestApp at={piePage}/>);

    expect(announcements.include(await drawnPie.script())).toBe(false);
  });

  test('should open the part with the need the pie answers', async () => {
    render(<TestApp at={piePage}/>);

    expect(await drawnPie.opening()).toHaveTextContent(
      /^The trader can see who owns the session, so that the whole pot reads in one circle\.$/);
  });

  test('should name the drawing by its size', async () => {
    render(<TestApp at={piePage}/>);

    expect(await drawnPie.drawingCaption()).toHaveTextContent(/^The drawing · 120 across$/);
  });

  test('should list what each of the four buckets bought and sold beside the buttons', async () => {
    render(<TestApp at={piePage}/>);

    expect(await drawnPie.listed()).toHaveTextContent(/^bought, sold: 6 3 \| 2 5 \| 8 2 \| 3 4$/);
  });

  test('should say over the drawing what share of the total was bought, and how much', async () => {
    render(<TestApp at={piePage}/>);

    expect(await drawnPie.bought()).toHaveTextContent(/^58% bought, 19 bitcoin$/);
  });

  test('should say under the drawing what share of the total was sold, and how much', async () => {
    render(<TestApp at={piePage}/>);

    expect(await drawnPie.sold()).toHaveTextContent(/^42% sold, 14 bitcoin$/);
  });

  test('should say how far round the turn the bought wedge reaches', async () => {
    render(<TestApp at={piePage}/>);

    expect(await drawnPie.result()).toHaveTextContent(
      /^Bought is 19 of the 33 bitcoin traded, so its wedge is 207\.3 degrees of the turn\.$/);
  });

  test('should recut the circle once the next bucket sells more than it buys', async () => {
    render(<TestApp at={piePage}/>);

    await drawnPie.addNextBucket();

    expect(await drawnPie.result()).toHaveTextContent(
      /^Bought is 21 of the 44 bitcoin traded, so its wedge is 171\.8 degrees of the turn\.$/);
  });

  test('should link the working code on the site', async () => {
    render(<TestApp at={piePage}/>);

    expect(await drawnPie.workingCode()).toEqual([
      ['Pie/pieShapes.ts', repository.file('src/pages/Demos/Charts/Pie/pieShapes.ts')],
      ['PieWedges/PieWedges.tsx', repository.file('src/pages/Demos/Charts/Pie/PieWedges/PieWedges.tsx')]
    ]);
  });

  test('should show the HTML that draws the pie, found by its heading', async () => {
    render(<TestApp at={piePage}/>);

    expect(await drawnPie.htmlListing()).toBeInTheDocument();
  });
});
