import {render, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {TestApp} from '@__test_support/TestApp';
import {chartPageAt, demoPage, demosAt} from '@pages/Demos/__test_support';
import {clipboards, theWorkspacePart} from '@pages/Demos/Charts/__test_support';

describe('the workspace part', () => {
  test('should open on what the part says in the parts list', async () => {
    render(<TestApp at={chartPageAt('the-workspace')}/>);

    expect(await theWorkspacePart.opening()).toHaveTextContent(new RegExp(
      '^The trader reads several charts of the same trades together, because each one answers a different '
      + 'question, and comes back to find them as they left them\\.$'));
  });

  test('should link the z-index tab, where the reader built a menu', async () => {
    render(<TestApp at={chartPageAt('the-workspace')}/>);

    expect(demoPage.linksToTabsIn(await theWorkspacePart.find())).toContainEqual(['Z-index tab', demosAt('z-index')]);
  });

  test('should link the drag sort tab, whose items move by their grip', async () => {
    render(<TestApp at={chartPageAt('the-workspace')}/>);

    expect(demoPage.linksToTabsIn(await theWorkspacePart.find()))
      .toContainEqual(['Drag sort tab', demosAt('drag-and-drop')]);
  });

  test('should link the state it glosses to the z-index part that defines it', async () => {
    render(<TestApp at={chartPageAt('the-workspace')}/>);

    const whyThePopoverWins = demosAt('z-index/why-the-popover-wins');

    expect(demoPage.linksToPageIn(await theWorkspacePart.find(), whyThePopoverWins))
      .toContainEqual(['state', whyThePopoverWins]);
  });

  test('should link the dials it glosses to the accordions tab, which teaches them', async () => {
    render(<TestApp at={chartPageAt('the-workspace')}/>);

    expect(demoPage.linksToTabsIn(await theWorkspacePart.find())).toContainEqual(['dials', demosAt('accordions')]);
  });

  describe('under the desk', () => {
    test('should count the charts on the desk and name them in order', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?charts=candles,price')}/>);

      const count = await theWorkspacePart.termFor(/ on the desk:$/);

      expect(count).toHaveTextContent(/^2 charts on the desk:$/);
      expect(theWorkspacePart.describedBy(count)).toHaveTextContent(/^Candles, Price line\.$/);
    });

    test('should count a lone chart as one chart', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?charts=pie')}/>);

      expect(await theWorkspacePart.termFor(/ on the desk:$/)).toHaveTextContent(/^1 chart on the desk:$/);
    });

    test('should say what the page left out of the address', async () => {
      render(<TestApp at={chartPageAt('the-workspace', '?charts=pie,bogus')}/>);

      expect(await theWorkspacePart.description('What the page left out:'))
        .toHaveTextContent(/^“bogus” isn’t a chart\.$/);
    });

    test('should say a reader who just arrived has no earlier address to go back to', async () => {
      render(<TestApp at={chartPageAt('the-workspace')} environment={{history: {state: {idx: 0}}}}/>);

      expect(await theWorkspacePart.description('Back:'))
        .toHaveTextContent(/^no earlier address yet\. Change the desk, then press Back\.$/);
    });

    test('should count one earlier address to go back to', async () => {
      render(<TestApp at={chartPageAt('the-workspace')} environment={{history: {state: {idx: 1}}}}/>);

      expect(await theWorkspacePart.description('Back:')).toHaveTextContent(new RegExp('^1 earlier address to go back '
        + 'to\\. An add, a removal and a move with the arrow keys each leave one\\. A drag leaves none\\.$'));
    });

    test('should count every earlier address to go back to', async () => {
      render(<TestApp at={chartPageAt('the-workspace')} environment={{history: {state: {idx: 3}}}}/>);

      expect(await theWorkspacePart.description('Back:')).toHaveTextContent(new RegExp('^3 earlier addresses to go back '
        + 'to\\. An add, a removal and a move with the arrow keys each leave one\\. A drag leaves none\\.$'));
    });

    test('should give the link to this desk, which opens these charts in this order', async () => {
      const here = chartPageAt('the-workspace', '?charts=candles,price');
      render(<TestApp at={here} environment={{origin: 'https://reader.example'}}/>);

      const link = await theWorkspacePart.description('The link to this desk:');

      expect(link).toHaveTextContent(`https://reader.example${here}. Anyone who opens it sees these charts in this `
        + 'order. So does a bookmark of it.');
      expect(within(link).getByRole('link', {name: `https://reader.example${here}`})).toHaveAttribute('href', here);
    });
  });

  test('should offer a messy desk to try, keeping the reader\'s other dials', async () => {
    render(<TestApp at={chartPageAt('the-workspace', '?pace=lazy&charts=candles')}/>);

    expect(await theWorkspacePart.tryLink())
      .toHaveAttribute('href', chartPageAt('the-workspace', '?pace=lazy&charts=pie,bogus,pie,candles:day'));
  });

  describe('copying the link to this desk', () => {
    const here = chartPageAt('the-workspace', '?charts=candles,price');

    test('should copy this desk\'s link and say so', async () => {
      const clipboard = clipboards.accepting();
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard}}/>);

      await userEvent.click(await theWorkspacePart.copyButton('copy the link to this desk'));

      expect(clipboard.written).toEqual([`https://reader.example${here}`]);
      expect(await theWorkspacePart.copyButton('link copied')).toBeVisible();
    });

    test('should say when the browser refuses the copy', async () => {
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard: clipboards.refusing}}/>);

      await userEvent.click(await theWorkspacePart.copyButton('copy the link to this desk'));

      expect(await theWorkspacePart.copyButton('the browser refused the copy')).toBeVisible();
    });

    test('should say the browser refused the copy when it offers no clipboard', async () => {
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard: undefined}}/>);

      await userEvent.click(await theWorkspacePart.copyButton('copy the link to this desk'));

      expect(await theWorkspacePart.copyButton('the browser refused the copy')).toBeVisible();
    });

    test('should offer the copy again once the desk has changed', async () => {
      render(<TestApp at={here} environment={{origin: 'https://reader.example', clipboard: clipboards.accepting()}}/>);
      await userEvent.click(await theWorkspacePart.copyButton('copy the link to this desk'));

      await userEvent.click(await theWorkspacePart.tryLink());

      expect(await theWorkspacePart.copyButton('copy the link to this desk')).toBeVisible();
    });
  });
});
