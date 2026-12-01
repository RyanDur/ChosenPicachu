import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {explanation} from '@pages/Demos/Recipe/__test_support';
import {clearfixTray, positionExhibit} from '@pages/Demos/ZIndexDemo/__test_support';

const howPosition = 'z-index/how-position-places-a-box';
const title = 'How position places a box';

describe('the clearfix tray, in where Second goes', () => {
  test('should mark the float rule at the float step', async () => {
    render(<TestApp at={demosAt(howPosition, '?demos-second-position=absolute&demos-clearfix=in-the-flow')}/>);
    await explanation.part(title);

    await clearfixTray.stepsTo('2 · Float');

    expect(clearfixTray.markedRules()).toEqual(['.kid {', 'float: left;', '}']);
  });

  test('should mark the unseen box’s rule at the clearfix step', async () => {
    render(<TestApp at={demosAt(howPosition, '?demos-second-position=absolute&demos-clearfix=float')}/>);
    await explanation.part(title);

    await clearfixTray.stepsTo('3 · The clearfix');

    expect(clearfixTray.markedRules()).toEqual(['.parent::after {', 'content: "";', 'display: table;', 'clear: both;', '}']);
  });

  test('a tray saved with the old name for its step opens at that step, and reads with the new name', async () => {
    render(<TestApp at={demosAt(howPosition, '?demos-second-position=absolute&clearfix=float')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-second-position=absolute&demos-clearfix=float$/));
    await explanation.part(title);
    expect(clearfixTray.step('2 · Float')).toBeChecked();
  });

  test('should mark flow-root at what we have now', async () => {
    render(<TestApp at={demosAt(howPosition, '?demos-second-position=absolute&demos-clearfix=the-clearfix')}/>);
    await explanation.part(title);

    await clearfixTray.stepsTo('4 · What we have now');

    expect(clearfixTray.markedRules()).toEqual(['.parent {', 'display: flow-root;', '}']);
  });

  test('should open at the step a copied address names', async () => {
    render(<TestApp at={demosAt(howPosition, '?demos-second-position=absolute&demos-clearfix=the-clearfix')}/>);
    await explanation.part(title);

    expect(clearfixTray.step('3 · The clearfix')).toBeChecked();
  });

  test('should be as the reader left it when Second comes back to absolute', async () => {
    render(<TestApp at={demosAt(howPosition, '?demos-second-position=absolute&demos-clearfix=float')}/>);
    await explanation.part(title);
    await positionExhibit.choose('static');

    await positionExhibit.choose('absolute');

    expect(clearfixTray.step('2 · Float')).toBeChecked();
  });
});
