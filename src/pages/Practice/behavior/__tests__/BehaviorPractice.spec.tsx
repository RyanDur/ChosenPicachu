import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {demosAt, dials} from '@pages/Demos/__test_support';
import {practicePage} from '@pages/Practice/__test_support/practicePage';
import {recordAddress} from '@pages/Record';
import {readingOrder} from '@__test_support/readingOrder';
import {repository} from '@navigation';

const oneDirection = /^One direction\./;
const twoTracks = /^Two tracks\./;

describe('the Behavior practice tab', () => {
  test('should send the reader who follows the tables demo to where both builds can be chosen', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    await practicePage.follow('tables demo');

    expect(await dials.choice('world', 'React')).toBeVisible();
    expect(await dials.choice('world', 'Vanilla')).toBeVisible();
    expect(appAddress.shown()).toBe(demosAt('tables/resize', '?practice-place=behavior'));
  });

  test('should keep the build a reader chose when they follow the tables demo', async () => {
    render(<TestApp at={`${practicePage.address('behavior')}?demos-world=vanilla`}/>);
    await practicePage.arrivedOn('Behavior');

    await practicePage.follow('tables demo');

    expect(await dials.choice('world', 'Vanilla')).toBeChecked();
    expect(appAddress.shown()).toBe(demosAt('tables/resize', '?demos-world=vanilla&practice-place=behavior'));
  });

  test('should send the one direction to the July 2014 moment', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.link('July 2014 moment')).toHaveAttribute('href', practicePage.leftFrom('behavior', recordAddress.ofMoment('oneDirection')));
  });

  test('should open the Behavior tab from its address', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);

    expect(await practicePage.arrivedOn('Behavior')).toBeInTheDocument();
    expect(practicePage.currentTab()).toBe('Behavior');
  });

  test('should send operable through a keyboard interface to the W3C, under the heading how I organize it', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.heading()).toBeVisible();
    expect(practicePage.link(/operable through a keyboard interface/))
      .toHaveAttribute('href', expect.stringContaining('w3.org'));
  });

  test('should head the Behavior tab’s parts in reading order, closing on the test the state has to pass', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.partHeadings()).toEqual([
      'What organizing behavior has to solve',
      'One reducer, one direction',
      'Code that reads as sentences',
      'Where the world comes in',
      'Trusted at the boundary',
      'When something fails',
      'The core and the shell',
      'The platform first',
      'Every gesture has a key',
      'The test the state has to pass'
    ]);
  });

  test('should draw one direction after the table’s reducer', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(readingOrder.breaks([
      practicePage.sample('DragSortableTable/model/reducer.ts on GitHub', 'const answering'),
      practicePage.figure(oneDirection)
    ])).toEqual([]);
  });

  test('should keep the one-direction drawing from a screen reader', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.drawingsSeenIn(oneDirection)).toEqual([]);
  });

  test('should send the sequence of events to Martin Fowler’s Event Sourcing', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.link(/Capture all changes to an application state as a sequence of events/))
      .toHaveAttribute('href', 'https://martinfowler.com/eaaDev/EventSourcing.html');
  });

  test('should send schemawax and its own description to its repository', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.link('schemawax')).toHaveAttribute('href', 'https://github.com/michaljanocko/schemawax');
    expect(practicePage.link(/Tiny typed data decoder/)).toHaveAttribute('href', 'https://github.com/michaljanocko/schemawax');
  });

  test('should send make illegal states unrepresentable to Wlaschin’s post', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.link(/make illegal states unrepresentable/))
      .toHaveAttribute('href', 'https://fsharpforfunandprofit.com/posts/designing-with-types-making-illegal-states-unrepresentable/');
  });

  test('should send the failure riding along untouched to sand', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.link(/rides along untouched until you decide what to do with it/))
      .toHaveAttribute('href', 'https://github.com/RyanDur/sand');
  });

  test('should send happy path to Wlaschin’s Railway Oriented Programming', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.link(/happy path/)).toHaveAttribute('href', 'https://fsharpforfunandprofit.com/rop/');
  });

  test('should draw the two tracks before the request for recent trades', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(readingOrder.breaks([
      practicePage.figure(twoTracks),
      practicePage.figure('components/market/recentTrades.ts on GitHub')
    ])).toEqual([]);
  });

  test('should keep the two-tracks drawing from a screen reader', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.drawingsSeenIn(twoTracks)).toEqual([]);
  });

  test('should send focus moving in an order that preserves meaning to WCAG’s focus order', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.link(/in an order that preserves meaning and operability/))
      .toHaveAttribute('href', 'https://www.w3.org/WAI/WCAG21/Understanding/focus-order.html');
  });

  test('should send the output’s announcement to MDN’s output element', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.link(/without requiring that focus is switched away/))
      .toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/output');
  });

  test('should send status message to WCAG’s status messages', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.link('status message'))
      .toHaveAttribute('href', 'https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html');
  });

  test('should send CustomEvent to MDN', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.link('CustomEvent'))
      .toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent');
  });
  test('should link the model’s specs to their folder', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.linkUnder('The test the state has to pass', 'The specs for the table’s model'))
      .toHaveAttribute('href', repository.directory('src/components/DragSortableTable/model/__tests__'));
  });

  test('should send the quotation on how journeys run to the rules for journeys', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.linkUnder('The test the state has to pass', /^“Journeys run as a reader/)).toHaveAttribute('href', repository.file('.claude/rules/journeys.md'));
  });

  test('should send the type check to the pull request\'s checks', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.linkUnder('The test the state has to pass', 'before it can merge'))
      .toHaveAttribute('href', repository.file('.github/workflows/checks.yml'));
  });

  test('should send the quotation of the ref rule to the rules for components', async () => {
    render(<TestApp at={practicePage.address('behavior')}/>);
    await practicePage.arrivedOn('Behavior');

    expect(practicePage.linkUnder('The test the state has to pass', /^“A useRef is allowed only/))
      .toHaveAttribute('href', repository.file('.claude/rules/components.md'));
  });
});
