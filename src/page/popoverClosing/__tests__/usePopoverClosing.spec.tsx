import {render, waitFor} from '@testing-library/react';
import {freshBrowser} from '@__test_support/freshBrowser';
import {TestApp} from '@__test_support/TestApp';
import {ClosingPopovers, closingPopovers} from '../__test_support/closingPopover';

describe('a popover that closes on Back and past a phone', () => {
  test('should close on Back while it is open', async () => {
    const page = freshBrowser().tab();
    render(<TestApp page={page}><ClosingPopovers/></TestApp>);
    await closingPopovers.bothOpen();

    page.goesThroughHistoryTo('/');

    await waitFor(() => expect(closingPopovers.theOneKeptIsOpen()).toBe(false));
  });

  test('should hear no Back once React takes it out while open', async () => {
    const page = freshBrowser().tab();
    render(<TestApp page={page}><ClosingPopovers/></TestApp>);
    await closingPopovers.bothOpen();
    await closingPopovers.oneTakenOut();

    page.goesThroughHistoryTo('/');

    await waitFor(() => expect(closingPopovers.theOneKeptIsOpen()).toBe(false));
    expect(closingPopovers.closingsOfTheOneTakenOut()).toHaveTextContent('0');
  });

  test('should hear no widening past a phone once React takes it out while open', async () => {
    const page = freshBrowser().tab();
    page.turnsInto('phone');
    render(<TestApp page={page}><ClosingPopovers/></TestApp>);
    await closingPopovers.bothOpen();
    await closingPopovers.oneTakenOut();

    page.turnsInto('desktop');

    await waitFor(() => expect(closingPopovers.theOneKeptIsOpen()).toBe(false));
    expect(closingPopovers.closingsOfTheOneTakenOut()).toHaveTextContent('0');
  });

  test('should still close on Back once a popover inside it has closed', async () => {
    const page = freshBrowser().tab();
    render(<TestApp page={page}><ClosingPopovers/></TestApp>);
    await closingPopovers.bothOpen();
    await closingPopovers.insideOpensAndCloses();

    page.goesThroughHistoryTo('/');

    await waitFor(() => expect(closingPopovers.theOneKeptIsOpen()).toBe(false));
  });

  test('should hear no Back for a popover whose opening was refused', async () => {
    const page = freshBrowser().tab();
    render(<TestApp page={page}><ClosingPopovers/></TestApp>);
    await closingPopovers.bothOpen();
    await closingPopovers.refusedOpens();

    page.goesThroughHistoryTo('/');

    await waitFor(() => expect(closingPopovers.theOneKeptIsOpen()).toBe(false));
    expect(closingPopovers.closingsOfTheOneRefused()).toHaveTextContent('0');
  });
});
