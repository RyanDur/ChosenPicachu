import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/appAddress';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {explanation} from '@pages/Demos/tutorial/__test_support';
import {clearfixTray} from '@pages/Demos/ZIndex/positionPart/PositionExhibit/ClearfixTray/__test_support/clearfixTray';
import {positionExhibit} from '@pages/Demos/ZIndex/positionPart/PositionExhibit/__test_support/positionExhibit';

const positionPath = 'z-index/how-position-places-a-box';
const title = 'How position places a box';

describe('the clearfix tray, in where Second goes', () => {
  test('should say once, under both its listings, that they were written for the page while Second is in the flow',
    async () => {
      render(<TestApp at={demosAt(positionPath, '?demos-second-position=absolute&demos-clearfix=in-the-flow')}/>);
      await explanation.part(title);

      expect(clearfixTray.listingsRead()).toEqual([
        'a listing', 'Written for this page', 'a listing from the site',
        'a listing', 'a listing', 'Written for this page'
      ]);
    });

  test('should say its markup was written for the page, above the style sheet taken from the site, once Second floats',
    async () => {
      render(<TestApp at={demosAt(positionPath, '?demos-second-position=absolute&demos-clearfix=float')}/>);
      await explanation.part(title);

      expect(clearfixTray.listingsRead()).toEqual([
        'a listing', 'Written for this page', 'a listing from the site',
        'a listing', 'Written for this page', 'a listing from the site'
      ]);
    });

  test('should mark the sample once the reader steps to float, where nothing was marked before', async () => {
    render(<TestApp at={demosAt(positionPath, '?demos-second-position=absolute&demos-clearfix=in-the-flow')}/>);
    await explanation.part(title);
    expect(clearfixTray.marks()).toHaveLength(0);

    await clearfixTray.stepsTo('2 · Float');

    expect(clearfixTray.marks()).not.toHaveLength(0);
  });

  test('should mark another part of the sample once the reader steps on to the clearfix', async () => {
    render(<TestApp at={demosAt(positionPath, '?demos-second-position=absolute&demos-clearfix=float')}/>);
    await explanation.part(title);
    const atFloat = clearfixTray.markedWords();

    await clearfixTray.stepsTo('3 · The clearfix');

    const after = clearfixTray.markedWords();
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(atFloat);
  });

  test('should mark another part of the sample once the reader steps on to what we have now', async () => {
    render(<TestApp at={demosAt(positionPath, '?demos-second-position=absolute&demos-clearfix=the-clearfix')}/>);
    await explanation.part(title);
    const clearfixWords = clearfixTray.markedWords();

    await clearfixTray.stepsTo('4 · What we have now');

    const after = clearfixTray.markedWords();
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(clearfixWords);
  });

  test('a tray saved with the old name for its step opens at that step, and reads with the new name', async () => {
    render(<TestApp at={demosAt(positionPath, '?demos-second-position=absolute&clearfix=float')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-second-position=absolute&demos-clearfix=float$/));
    await explanation.part(title);
    expect(clearfixTray.step('2 · Float')).toBeChecked();
  });

  test('should open at the step a copied address names', async () => {
    render(<TestApp at={demosAt(positionPath, '?demos-second-position=absolute&demos-clearfix=the-clearfix')}/>);
    await explanation.part(title);

    expect(clearfixTray.step('3 · The clearfix')).toBeChecked();
  });

  test('should be as the reader left it when Second comes back to absolute', async () => {
    render(<TestApp at={demosAt(positionPath, '?demos-second-position=absolute&demos-clearfix=float')}/>);
    await explanation.part(title);
    await positionExhibit.choose('static');

    await positionExhibit.choose('absolute');

    expect(clearfixTray.step('2 · Float')).toBeChecked();
  });

  test('should be offered, with its question, once Second is absolute', async () => {
    render(<TestApp at={demosAt(positionPath)}/>);
    await explanation.part(title);

    await positionExhibit.choose('absolute');

    expect(clearfixTray.question()).toBeVisible();
    expect(clearfixTray.opener()).toBeVisible();
  });

  test('should not be offered once Second is at any other position', async () => {
    render(<TestApp at={demosAt(positionPath, '?demos-second-position=absolute')}/>);
    await explanation.part(title);
    expect(clearfixTray.opener()).toBeVisible();

    await positionExhibit.choose('sticky');

    expect(clearfixTray.openerIfOffered()).not.toBeInTheDocument();
  });

  test('should say the parent collapses to a line once its children float', async () => {
    render(<TestApp at={demosAt(positionPath, '?demos-second-position=absolute&demos-clearfix=in-the-flow')}/>);
    await explanation.part(title);
    expect(clearfixTray.parentStatus()).toHaveTextContent(/^The parent wraps First and Second\.$/);

    await clearfixTray.stepsTo('2 · Float');

    expect(clearfixTray.parentStatus()).toHaveTextContent(
      /^The parent collapses to a line\. First and Second hang outside it, and the rest of the page slides up under them\.$/);
  });

  test('should say the parent holds its floats again once the reader steps to the clearfix', async () => {
    render(<TestApp at={demosAt(positionPath, '?demos-second-position=absolute&demos-clearfix=float')}/>);
    await explanation.part(title);

    await clearfixTray.stepsTo('3 · The clearfix');

    expect(clearfixTray.parentStatus()).toHaveTextContent(
      /^The parent holds its floats again, with one more rule and an unseen box\.$/);
  });

  test('should say the parent still holds its floats once the reader steps to what we have now', async () => {
    render(<TestApp at={demosAt(positionPath, '?demos-second-position=absolute&demos-clearfix=the-clearfix')}/>);
    await explanation.part(title);

    await clearfixTray.stepsTo('4 · What we have now');

    expect(clearfixTray.parentStatus()).toHaveTextContent(/^The parent holds its floats, with one declaration\.$/);
  });

  test('should close from the control that opened it, and leave the focus there', async () => {
    render(<TestApp at={demosAt(positionPath, '?demos-second-position=absolute')}/>);
    await explanation.part(title);
    await clearfixTray.opens();
    await waitFor(() => expect(clearfixTray.steps()).toBeVisible());

    await clearfixTray.closes();

    await waitFor(() => expect(clearfixTray.opener()).toHaveFocus());
    expect(clearfixTray.steps()).not.toBeVisible();
  });
});
