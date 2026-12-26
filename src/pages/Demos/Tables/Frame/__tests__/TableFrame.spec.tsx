import {render, waitFor} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {freshBrowser} from '@__test_support/freshBrowser';
import {tradeHistoryKeepsQuiet} from '@__test_support/server';
import {demoPage, demosAt} from '@pages/Demos/__test_support';
import {menuFrame} from '../../__test_support';
import {TableFrame} from '../TableFrame';

describe('a frame that was given no table', () => {
  test('says the table could not be assembled', async () => {
    render(<TestApp><TableFrame/></TestApp>);

    expect(await demoPage.findAlert()).toHaveTextContent('the table could not be assembled');
  });
});

describe('a frame on a page the reader moves back through', () => {
  test('tells the frame the reader went back', async () => {
    tradeHistoryKeepsQuiet();
    const tab = freshBrowser().tab();
    render(<TestApp at={demosAt('tables/menu', '?demos-world=vanilla&demos-ordered=trades,descending')} page={tab}/>);
    const heard = menuFrame.heardBy(await menuFrame.found());
    await waitFor(() => expect(heard.choices()).toBe(1));

    tab.goesThroughHistoryTo(demosAt('tables/menu', '?demos-world=vanilla'));

    await waitFor(() => expect(heard.traversals()).toBe(1));
  });
});
