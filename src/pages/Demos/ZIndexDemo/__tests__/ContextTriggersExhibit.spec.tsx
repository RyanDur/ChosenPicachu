import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demoPage, demosAt} from '@pages/Demos/__test_support';
import {explanation} from '@pages/Demos/Recipe/__test_support';
import {contextTriggersExhibit} from '@pages/Demos/ZIndexDemo/__test_support';

const heading = 'What else forms a stacking context';
const whatElseForms = 'z-index/what-else-forms-a-stacking-context';

describe('the part on what else forms a stacking context', () => {
  test('should offer, in order, the five things card A can wear, with nothing chosen at first', async () => {
    render(<TestApp at={demosAt(whatElseForms)}/>);

    const exhibit = await contextTriggersExhibit.find();

    expect(contextTriggersExhibit.wearsOffered(exhibit))
      .toEqual(['nothing', 'z-index: 1', 'opacity: 0.9', 'transform: rotate(-1deg)', 'isolation: isolate']);
    expect(contextTriggersExhibit.wear(exhibit, 'nothing')).toBeChecked();
  });

  test('should write the wear into the address, and bring it back from there', async () => {
    const {unmount} = render(<TestApp at={demosAt(whatElseForms)}/>);
    await contextTriggersExhibit.putOn(await contextTriggersExhibit.find(), 'transform: rotate(-1deg)');
    expect(demoPage.urlSearch()).toHaveTextContent(/[?&]demos-wears=transform(&|$)/);
    unmount();

    render(<TestApp at={demosAt(whatElseForms, '?demos-wears=transform')}/>);

    expect(contextTriggersExhibit.wear(await contextTriggersExhibit.find(), 'transform: rotate(-1deg)')).toBeChecked();
  });

  test('should mark another part of the CSS once card A puts on opacity: 0.9', async () => {
    render(<TestApp at={demosAt(whatElseForms)}/>);
    const exhibit = await contextTriggersExhibit.find();
    const wearingNothing = contextTriggersExhibit.markedWords(exhibit);

    await contextTriggersExhibit.putOn(exhibit, 'opacity: 0.9');

    const after = contextTriggersExhibit.markedWords(exhibit);
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(wearingNothing);
  });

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

  test('should say card A forms no stacking context while it wears nothing', async () => {
    render(<TestApp at={demosAt(whatElseForms)}/>);

    const exhibit = await contextTriggersExhibit.find();

    expect(contextTriggersExhibit.cardA(exhibit)).toHaveTextContent(/^Card A · no context/);
    expect(contextTriggersExhibit.whatWasDrawn(exhibit)).toHaveTextContent(
      /^The list opens over card B\. Card A forms no stacking context\.$/);
  });

  test('should say card A forms a stacking context once it puts on opacity: 0.9', async () => {
    render(<TestApp at={demosAt(whatElseForms)}/>);
    const exhibit = await contextTriggersExhibit.find();

    await contextTriggersExhibit.putOn(exhibit, 'opacity: 0.9');

    expect(contextTriggersExhibit.cardA(exhibit)).toHaveTextContent(/^Card A · a context/);
    expect(contextTriggersExhibit.whatWasDrawn(exhibit)).toHaveTextContent(
      /^The list drops under card B\. Card A now forms a stacking context\.$/);
  });
});
