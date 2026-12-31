import {FC} from 'react';
import {render} from '@testing-library/react';
import {freshBrowser} from '@__test_support/freshBrowser';
import {PageContext} from '@page/pageWindow';
import {framedWindow} from '../__test_support/framedWindow';
import {useFrameMessages} from '../useFrameMessages';

type Hearing = Parameters<typeof useFrameMessages>[0];

const Listener: FC<Hearing> = hearing => {
  useFrameMessages(hearing);
  return null;
};

const twoFrames = async (): Promise<{framed: Window; other: Window}> => {
  render(<><iframe title="the table"/><iframe title="another table"/></>);
  return {framed: await framedWindow.titled('the table'), other: await framedWindow.titled('another table')};
};

describe('the messages a page hears from its frame', () => {
  test('are the ones the frame sends', async () => {
    const {framed} = await twoFrames();
    const tab = freshBrowser().tab();
    const heard: unknown[] = [];
    render(<PageContext value={tab}><Listener load={{framed}} hears={said => heard.push(said)}/></PageContext>);

    await tab.isSent({from: framed, saying: 'a column moved'});

    expect(heard).toEqual(['a column moved']);
  });

  test('leave out what another window sends', async () => {
    const {framed, other} = await twoFrames();
    const tab = freshBrowser().tab();
    const heard: unknown[] = [];
    render(<PageContext value={tab}><Listener load={{framed}} hears={said => heard.push(said)}/></PageContext>);

    await tab.isSent({from: other, saying: 'from another window'});
    await tab.isSent({from: framed, saying: 'from the frame'});

    expect(heard).toEqual(['from the frame']);
  });

  test('leave out what another origin sends', async () => {
    const {framed} = await twoFrames();
    const tab = freshBrowser().tab();
    const heard: unknown[] = [];
    render(<PageContext value={tab}><Listener load={{framed}} hears={said => heard.push(said)}/></PageContext>);

    await tab.isSent({from: framed, origin: 'https://elsewhere.example', saying: 'from another origin'});
    await tab.isSent({from: framed, saying: 'from our origin'});

    expect(heard).toEqual(['from our origin']);
  });

  test('stop once the frame is gone', async () => {
    const {framed} = await twoFrames();
    const tab = freshBrowser().tab();
    const heard: unknown[] = [];
    const {rerender} = render(
      <PageContext value={tab}><Listener load={{framed}} hears={said => heard.push(said)}/></PageContext>);
    await tab.isSent({from: framed, saying: 'while it stood'});

    rerender(<PageContext value={tab}><Listener hears={said => heard.push(said)}/></PageContext>);
    await tab.isSent({from: framed, saying: 'after it went'});

    expect(heard).toEqual(['while it stood']);
  });

  test('are heard by what the page does with them now', async () => {
    const {framed} = await twoFrames();
    const tab = freshBrowser().tab();
    const heard: string[] = [];
    const {rerender} = render(
      <PageContext value={tab}><Listener load={{framed}} hears={() => heard.push('before')}/></PageContext>);

    rerender(<PageContext value={tab}><Listener load={{framed}} hears={() => heard.push('now')}/></PageContext>);
    await tab.isSent({from: framed, saying: 'a column moved'});

    expect(heard).toEqual(['now']);
  });
});
