import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {explanation} from '@pages/Demos/Recipe/__test_support';

const heading = 'What else forms a stacking context';
const whatElseForms = 'z-index/what-else-forms-a-stacking-context';

describe('the part on what else forms a stacking context', () => {
  test('should send position: relative to its page at MDN', async () => {
    render(<TestApp at={demosAt(whatElseForms)}/>);

    const part = await explanation.part(heading);

    expect(explanation.linkNamed(part, 'position: relative')).toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/CSS/position');
  });

  test('should send the reader to how position places a box to press position’s values', async () => {
    render(<TestApp at={demosAt(whatElseForms)}/>);

    const part = await explanation.part(heading);
    const run = explanation.runTelling(part, /is not enough on its own, and neither is absolute/);

    expect(explanation.linkNamed(run, 'How position places a box')).toHaveAttribute('href', demosAt('z-index/how-position-places-a-box'));
  });

  test('should send z-index: 1 to its page at MDN', async () => {
    render(<TestApp at={demosAt(whatElseForms)}/>);

    const part = await explanation.part(heading);

    expect(explanation.linkNamed(part, 'z-index: 1')).toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/CSS/z-index');
  });

  test('should send opacity: 0.9 to its page at MDN', async () => {
    render(<TestApp at={demosAt(whatElseForms)}/>);

    const part = await explanation.part(heading);

    expect(explanation.linkNamed(part, 'opacity: 0.9')).toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/CSS/opacity');
  });

  test('should send transform: rotate(-1deg) to its page at MDN', async () => {
    render(<TestApp at={demosAt(whatElseForms)}/>);

    const part = await explanation.part(heading);

    expect(explanation.linkNamed(part, 'transform: rotate(-1deg)')).toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/CSS/transform');
  });

  test('should send isolation: isolate to its page at MDN', async () => {
    render(<TestApp at={demosAt(whatElseForms)}/>);

    const part = await explanation.part(heading);

    expect(explanation.linkNamed(part, 'isolation: isolate')).toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/CSS/isolation');
  });

  test('should open every MDN page it sends the reader to in a new tab, as the other z-index pages do', async () => {
    render(<TestApp at={demosAt(whatElseForms)}/>);
    const part = await explanation.part(heading);

    expect(explanation.linksTo(part, 'https://developer.mozilla.org/').map(link => link.getAttribute('target')))
      .toEqual(['_blank', '_blank', '_blank', '_blank', '_blank', '_blank']);
  });

  test('should open its run on MDN’s whole list', async () => {
    render(<TestApp at={demosAt(whatElseForms)}/>);
    const part = await explanation.part(heading);

    expect(explanation.linkNamed(part, 'the whole list'))
      .toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_positioned_layout/Stacking_context');
  });
});
