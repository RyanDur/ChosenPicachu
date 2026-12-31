import {render, waitFor} from '@testing-library/react';
import {freshBrowser} from '@__test_support/freshBrowser';
import {TestApp} from '@__test_support/TestApp';
import {ClosingPopovers, closingPopovers} from '../__test_support/closingPopovers';

describe('a popover that closes on Back and past a phone', () => {
  test('should close on Back while it is open', async () => {
    const page = freshBrowser().tab();
    render(<TestApp page={page}><ClosingPopovers/></TestApp>);
    await closingPopovers.bothOpen();
    expect(closingPopovers.isKeptOneOpen()).toBe(true);

    page.goesThroughHistoryTo('/');

    await waitFor(() => expect(closingPopovers.isKeptOneOpen()).toBe(false));
  });

  test('should leave nothing listening for Back once React takes it out while open', async () => {
    const page = freshBrowser().tab();
    render(<TestApp page={page}><ClosingPopovers/></TestApp>);
    const listeningBefore = page.listenersFor('popstate');
    await closingPopovers.oneToTakeOutOpens();
    expect(page.listenersFor('popstate')).toBeGreaterThan(listeningBefore);

    await closingPopovers.oneTakenOut();

    expect(page.listenersFor('popstate')).toBe(listeningBefore);
  });

  test('should leave nothing listening for a wider view once React takes it out while open', async () => {
    const page = freshBrowser().tab();
    page.turnsInto('phone');
    render(<TestApp page={page}><ClosingPopovers/></TestApp>);
    const listeningBefore = page.listenersFor('change');
    await closingPopovers.oneToTakeOutOpens();
    expect(page.listenersFor('change')).toBeGreaterThan(listeningBefore);

    await closingPopovers.oneTakenOut();

    expect(page.listenersFor('change')).toBe(listeningBefore);
  });

  test('should be done leaving on Back though its element had already gone from the page', async () => {
    const page = freshBrowser().tab();
    render(<TestApp page={page}><ClosingPopovers/></TestApp>);
    await closingPopovers.opensThenLosesItsElement();

    page.goesThroughHistoryTo('/');

    await waitFor(() => expect(closingPopovers.detachedCount()).toHaveTextContent('1'));
    expect(closingPopovers.detachedStatus()).toHaveTextContent('settled');
  });

  test('should still close on Back once a popover inside it has closed', async () => {
    const page = freshBrowser().tab();
    render(<TestApp page={page}><ClosingPopovers/></TestApp>);
    await closingPopovers.bothOpen();
    await closingPopovers.insideOpensAndCloses();
    expect(closingPopovers.isKeptOneOpen()).toBe(true);

    page.goesThroughHistoryTo('/');

    await waitFor(() => expect(closingPopovers.isKeptOneOpen()).toBe(false));
  });

  test('should hear no Back for a popover whose opening was refused', async () => {
    const page = freshBrowser().tab();
    render(<TestApp page={page}><ClosingPopovers/></TestApp>);
    await closingPopovers.bothOpen();
    await closingPopovers.refusedOpens();
    expect(closingPopovers.isKeptOneOpen()).toBe(true);

    page.goesThroughHistoryTo('/');

    await waitFor(() => expect(closingPopovers.isKeptOneOpen()).toBe(false));
    expect(closingPopovers.refusedCount()).toHaveTextContent('0');
  });
});
