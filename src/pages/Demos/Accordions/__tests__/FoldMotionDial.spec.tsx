import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {outOfReadingOrder} from '@__test_support/readingOrder';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {accordionsTab} from '@pages/Demos/Accordions/__test_support/accordionsTab';

const measuredHeight = 'accordions/the-measured-height';

describe('the fold motion on a part’s page', () => {
  test('should open on the reveal', async () => {
    render(<TestApp at={demosAt(measuredHeight)}/>);

    const motions = await accordionsTab.choice('fold motion');

    expect(accordionsTab.pill(motions, 'Reveal')).toBeChecked();
  });

  test('should have its name written once in its row', async () => {
    render(<TestApp at={demosAt(measuredHeight)}/>);

    const row = await accordionsTab.choiceRow('fold motion');

    expect(accordionsTab.timesNamed(row, 'fold motion')).toBe(1);
  });

  test('should hold its pills before its reading, so a screen reader meets the choice first', async () => {
    render(<TestApp at={demosAt(measuredHeight)}/>);

    const row = await accordionsTab.choiceRow('fold motion');

    expect(outOfReadingOrder([accordionsTab.choiceIn(row, 'fold motion'), accordionsTab.readingIn(row)])).toEqual([]);
  });

  test('should write the motion chosen into the address', async () => {
    render(<TestApp at={demosAt(measuredHeight)}/>);
    const motions = await accordionsTab.choice('fold motion');

    await accordionsTab.choose('fold motion', 'Drawer');

    expect(demosPage.urlSearch()).toHaveTextContent(/[?&]demos-fold-motion=drawer(&|$)/);
    expect(accordionsTab.pill(motions, 'Drawer')).toBeChecked();
  });

  test('should keep the fold type chosen before it, in the address and on the link to the next part', async () => {
    render(<TestApp at={demosAt(measuredHeight)}/>);

    await accordionsTab.choose('fold type', 'Inclusive');
    await accordionsTab.choose('fold motion', 'Drawer');

    expect(demosPage.urlSearch()).toHaveTextContent('?demos-fold-type=inclusive&demos-fold-motion=drawer');
    expect(await partFoot.leadsOn()).toContainEqual(
      ['Next: 5. What the platform gives now', demosAt('accordions/what-the-platform-gives-now', '?demos-fold-type=inclusive&demos-fold-motion=drawer')]);
  });

  test('should read Reveal as the fold motion once it is chosen over static', async () => {
    render(<TestApp at={demosAt(measuredHeight, '?demos-fold-motion=static')}/>);

    const row = await accordionsTab.choiceRow('fold motion');
    await accordionsTab.choose('fold motion', 'Reveal');

    expect(accordionsTab.readingIn(row)).toHaveTextContent('The text is uncovered from its first line down.');
  });

  test('should read Drawer as the fold motion once it is chosen over static', async () => {
    render(<TestApp at={demosAt(measuredHeight, '?demos-fold-motion=static')}/>);

    const row = await accordionsTab.choiceRow('fold motion');
    await accordionsTab.choose('fold motion', 'Drawer');

    expect(accordionsTab.readingIn(row)).toHaveTextContent('The text slides down from under its bar.');
  });

  test('should read Static as the fold motion once it is chosen over reveal', async () => {
    render(<TestApp at={demosAt(measuredHeight, '?demos-fold-motion=reveal')}/>);

    const row = await accordionsTab.choiceRow('fold motion');
    await accordionsTab.choose('fold motion', 'Static');

    expect(accordionsTab.readingIn(row)).toHaveTextContent('The fold opens at once, with nothing moving.');
  });
});
