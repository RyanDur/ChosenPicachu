import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {chartPageAt} from '@pages/Demos/__test_support';
import {drawThePressure} from '@pages/Demos/Charts/__test_support';
import {repository} from '@navigation';

const thePressurePage = chartPageAt('draw-the-chart', '?builds=pressure');

describe('drawing the pressure', () => {
  test('should open the part with the need the pressure answers', async () => {
    render(<TestApp at={thePressurePage}/>);

    expect(await drawThePressure.opening()).toHaveTextContent(
      /^The trader can see who is driving the move, so that a push and a retreat stop looking alike\.$/);
  });

  test('should name the drawing by its size', async () => {
    render(<TestApp at={thePressurePage}/>);

    expect(await drawThePressure.drawingCaption()).toHaveTextContent(/^The drawing · 240 across, 104 down$/);
  });

  test('should list what each of the four buckets bought and sold beside the buttons', async () => {
    render(<TestApp at={thePressurePage}/>);

    expect(await drawThePressure.listed()).toHaveTextContent(/^bought, sold: 6 3 \| 2 5 \| 8 2 \| 3 4$/);
  });

  test('should add the next bucket to the list', async () => {
    render(<TestApp at={thePressurePage}/>);

    await drawThePressure.addTheNextBucket();

    expect(await drawThePressure.listed()).toHaveTextContent(/ \| 3 4 \| 2 9$/);
  });

  test('should list the four buckets again once the reader starts again', async () => {
    render(<TestApp at={thePressurePage}/>);
    await drawThePressure.addTheNextBucket();

    await drawThePressure.startAgain();

    expect(await drawThePressure.listed()).toHaveTextContent(/^bought, sold: 6 3 \| 2 5 \| 8 2 \| 3 4$/);
  });

  test('should say over the drawing that bought is above the line, and the tallest side', async () => {
    render(<TestApp at={thePressurePage}/>);

    expect(await drawThePressure.aboveTheLine()).toHaveTextContent(
      /^above the line: bought\. The tallest side is 8 bitcoin\.$/);
  });

  test('should say under the drawing that sold is below the line', async () => {
    render(<TestApp at={thePressurePage}/>);

    expect(await drawThePressure.belowTheLine()).toHaveTextContent(/^below the line: sold\.$/);
  });

  test('should say the tallest side reaches half the height', async () => {
    render(<TestApp at={thePressurePage}/>);

    expect(await drawThePressure.result()).toHaveTextContent(
      /^The tallest side is 8 bitcoin, and it reaches half the height\. Every other bar is its share of that\.$/);
  });

  test('should rescale to the heavier side once the next bucket sells more', async () => {
    render(<TestApp at={thePressurePage}/>);

    await drawThePressure.addTheNextBucket();

    expect(await drawThePressure.result()).toHaveTextContent(/^The tallest side is 9 bitcoin, /);
  });

  test('should stand the first bucket’s bought bar on the middle line, in the HTML listing', async () => {
    render(<TestApp at={thePressurePage}/>);

    expect(await drawThePressure.htmlListing()).toHaveTextContent('--shape-foot: 52px;');
  });

  test('should raise the first bucket’s bought bar to its share of half the height, in the HTML listing', async () => {
    render(<TestApp at={thePressurePage}/>);

    expect(await drawThePressure.htmlListing()).toHaveTextContent('--shape-height: 39;');
  });

  test('should hang the first bucket’s sold bar from the middle line, its foot the line plus its height, in the HTML listing', async () => {
    render(<TestApp at={thePressurePage}/>);

    expect(await drawThePressure.htmlListing()).toHaveTextContent('--shape-foot: 71.5px;');
  });

  test('should rescale the first bucket’s bought bar once the next bucket sells more, in the HTML listing', async () => {
    render(<TestApp at={thePressurePage}/>);

    await drawThePressure.addTheNextBucket();

    expect(await drawThePressure.htmlListing()).toHaveTextContent('--shape-height: 34.7;');
  });

  test('should link the working code on the site', async () => {
    render(<TestApp at={thePressurePage}/>);

    expect(await drawThePressure.workingCode()).toEqual([
      ['Pressure/pressure-shapes.ts', repository.file('src/pages/Demos/Charts/Pressure/pressure-shapes.ts')],
      ['Charts/Bar.tsx', repository.file('src/pages/Demos/Charts/Bar.tsx')]
    ]);
  });
});
