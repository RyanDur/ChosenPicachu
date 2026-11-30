import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {chartPageAt} from '@pages/Demos/__test_support';
import {drawThePressure} from '@pages/Demos/Charts/__test_support';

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
});
