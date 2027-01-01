import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {freshBrowser} from '@__test_support/freshBrowser';
import {standInTradeHistory} from '@__test_support/standInTradeHistory';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {partsHead} from '@pages/Demos/PartsLayout/PartsHead/__test_support/partsHead';
import {tableFrame} from '../__test_support/tableFrame';
import {TableFrame} from '..';

describe('a frame that was given no table', () => {
  test('says the table could not be assembled', async () => {
    render(<TestApp><TableFrame/></TestApp>);

    expect(await demosPage.findAlert()).toHaveTextContent('the table could not be assembled');
  });
});

describe('a frame on a page the reader moves back through', () => {
  test('tells the frame the reader went back', async () => {
    standInTradeHistory.keepsQuiet();
    const tab = freshBrowser().tab();
    const heard = tableFrame.messagesHeard();
    render(<TestApp at={demosAt('tables/menu', '?demos-world=vanilla&demos-ordered=trades,descending')} page={tab}/>);
    await tableFrame.found();
    await waitFor(() => expect(heard.choices()).toBe(1));

    tab.goesThroughHistoryTo(demosAt('tables/menu', '?demos-world=vanilla'));

    await waitFor(() => expect(heard.traversals()).toBe(1));
  });
});

describe('a frame on a page the reader changes around it', () => {
  test('is not told their choices again when they show the parts', async () => {
    standInTradeHistory.keepsQuiet();
    const tab = freshBrowser().tab();
    const heard = tableFrame.messagesHeard();
    render(<TestApp at={demosAt('tables/menu', '?demos-world=vanilla&demos-parts=hidden')} page={tab}/>);
    await tableFrame.found();
    await waitFor(() => expect(heard.choices()).toBe(1));

    await partsHead.pressShow();
    expect(await partsHead.offersToHide()).toBeInTheDocument();
    tab.goesThroughHistoryTo(demosAt('tables/menu', '?demos-world=vanilla'));
    await waitFor(() => expect(heard.traversals()).toBe(1));

    expect(heard.choices()).toBe(1);
  });
});
