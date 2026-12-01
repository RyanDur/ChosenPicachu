import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {Paths} from '@navigation';
import {chartPageAt, demoPage} from '@pages/Demos/__test_support';
import {TablesIntroduction} from '../Introduction';

describe('the tables tab’s introduction', () => {
  test('should say what it assumes from earlier tabs, linking each place it names', () => {
    render(<TestApp at="/"><TablesIntroduction/></TestApp>);

    expect(demoPage.assumedLinks()).toEqual([
      ['charts tab', `${Paths.demos}charts/`],
      ['Pressure part', chartPageAt('pressure')],
      ['drag sort tab', `${Paths.demos}drag-and-drop/`],
      ['z-index tab', `${Paths.demos}z-index/`],
      ['accordions tab', `${Paths.demos}accordions/`]
    ]);
  });

  test('should link each tab it names to that tab', () => {
    render(<TestApp at="/"><TablesIntroduction/></TestApp>);

    expect(demoPage.linksToTabs()).toEqual([
      ['charts tab', `${Paths.demos}charts/`],
      ['drag sort tab', `${Paths.demos}drag-and-drop/`],
      ['z-index tab', `${Paths.demos}z-index/`],
      ['accordions tab', `${Paths.demos}accordions/`]
    ]);
  });

  test('should link the charts’ pressure part, where Maybe is taught', () => {
    render(<TestApp at="/"><TablesIntroduction/></TestApp>);

    expect(demoPage.linksToPage(chartPageAt('pressure'))).toEqual([['Pressure part', chartPageAt('pressure')]]);
  });

  test('should link each term and each cite of Why the popover wins to its page', () => {
    render(<TestApp at="/"><TablesIntroduction/></TestApp>);

    expect(demoPage.linksToPage(`${Paths.demos}z-index/why-the-popover-wins/`)).toEqual([
      ['Why the popover wins', `${Paths.demos}z-index/why-the-popover-wins/`],
      ['events', `${Paths.demos}z-index/why-the-popover-wins/`],
      ['Why the popover wins', `${Paths.demos}z-index/why-the-popover-wins/`]
    ]);
  });
});
