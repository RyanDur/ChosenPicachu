import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {contextTriggersExhibit} from '@pages/Demos/ZIndex/contextTriggersPart/__test_support/contextTriggersExhibit';

const contextTriggersPath = 'z-index/what-else-forms-a-stacking-context';

describe('the part on what else forms a stacking context', () => {
  test('should offer, in order, the five things card A can wear, with nothing chosen at first', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);

    const exhibit = await contextTriggersExhibit.find();

    expect(contextTriggersExhibit.wearsOffered(exhibit))
      .toEqual(['nothing', 'z-index: 1', 'opacity: 0.9', 'transform: rotate(-1deg)', 'isolation: isolate']);
    expect(contextTriggersExhibit.wear(exhibit, 'nothing')).toBeChecked();
  });

  test('should write the wear into the address, and bring it back from there', async () => {
    const {unmount} = render(<TestApp at={demosAt(contextTriggersPath)}/>);
    await contextTriggersExhibit.putOn(await contextTriggersExhibit.find(), 'transform: rotate(-1deg)');
    expect(demosPage.urlSearch()).toHaveTextContent(/[?&]demos-wears=transform(&|$)/);
    unmount();

    render(<TestApp at={demosAt(contextTriggersPath, '?demos-wears=transform')}/>);

    expect(contextTriggersExhibit.wear(await contextTriggersExhibit.find(), 'transform: rotate(-1deg)')).toBeChecked();
  });

  test('should mark another part of the CSS once card A puts on opacity: 0.9', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);
    const exhibit = await contextTriggersExhibit.find();
    const wearingNothing = contextTriggersExhibit.markedWords(exhibit);

    await contextTriggersExhibit.putOn(exhibit, 'opacity: 0.9');

    const after = contextTriggersExhibit.markedWords(exhibit);
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(wearingNothing);
  });

  test('should say card A forms no stacking context while it wears nothing', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);

    const exhibit = await contextTriggersExhibit.find();

    expect(contextTriggersExhibit.cardA(exhibit)).toHaveTextContent(/^Card A · no context/);
    expect(contextTriggersExhibit.browserStatus(exhibit)).toHaveTextContent(
      /^The list opens over card B\. Card A forms no stacking context\.$/);
  });

  test('should say card A forms a stacking context once it puts on opacity: 0.9', async () => {
    render(<TestApp at={demosAt(contextTriggersPath)}/>);
    const exhibit = await contextTriggersExhibit.find();

    await contextTriggersExhibit.putOn(exhibit, 'opacity: 0.9');

    expect(contextTriggersExhibit.cardA(exhibit)).toHaveTextContent(/^Card A · a context/);
    expect(contextTriggersExhibit.browserStatus(exhibit)).toHaveTextContent(
      /^The list drops under card B\. Card A now forms a stacking context\.$/);
  });
});
