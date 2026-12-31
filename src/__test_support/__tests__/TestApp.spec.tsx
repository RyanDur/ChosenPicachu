import {FC, useEffect, useState} from 'react';
import {render, waitFor} from '@testing-library/react';
import {Route} from 'react-router';
import * as schema from 'schemawax';
import {CarriedLink} from '@navigation/carriedLink';
import {useEnvironment} from '@environment';
import {Environment} from '@transport';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {appAddress} from '@__test_support/appAddress';
import {appErrors} from '@__test_support/appErrors';
import {freshBrowser} from '@__test_support/freshBrowser';
import {tabStrip} from '@__test_support/tabStrip';
import {TestApp} from '@__test_support/TestApp';

const doors = [{display: 'First', param: 'first', to: '?tab=first'}, {display: 'Second', param: 'second', to: '?tab=second'}];

const Doors: FC = () => {
  const {tab} = useDecodedSearchParams({tab: schema.string});
  return <nav aria-label="doors"><ul>{doors.map(({display, param, to}) => <li key={param}>
    <CarriedLink to={to} aria-current={param === tab ? 'page' : undefined}>{display}</CarriedLink>
  </li>)}</ul></nav>;
};

describe('the test app', () => {
  test('the address probe never runs ahead of the screen', async () => {
    render(<TestApp at="/somewhere"><Doors/></TestApp>);

    await tabStrip('doors').open('Second');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('tab=second'));
    expect(tabStrip('doors').current()).toEqual(['Second']);
  });

  test('the page reads the search of the address the app is at, and follows each navigation', async () => {
    const page = freshBrowser().tab();
    render(<TestApp at="/somewhere?tab=first" page={page}><Doors/></TestApp>);

    expect(page.location.search).toBe('?tab=first');

    await tabStrip('doors').open('Second');

    await waitFor(() => expect(page.location.search).toBe('?tab=second'));
  });

  test('the page reads the search of the address the app is at from the first draw', () => {
    const page = freshBrowser().tab();
    const FirstRead: FC = () => <output aria-label="first read">{useState(() => page.location.search)[0]}</output>;

    render(<TestApp at="/somewhere?tab=first" page={page}><FirstRead/></TestApp>);

    expect(appAddress.firstRead()).toBe('?tab=first');
  });

  test('Back returns to the address the reader came from', async () => {
    render(<TestApp cameFrom="/before" at="/somewhere"><Doors/></TestApp>);

    await appAddress.back();

    await waitFor(() => expect(appAddress.shown()).toBe('/before'));
  });

  test('the page reads the search of the address Back returns to', async () => {
    const page = freshBrowser().tab();
    render(<TestApp cameFrom="/before?tab=first" at="/somewhere?tab=second" page={page}><Doors/></TestApp>);
    expect(page.location.search).toBe('?tab=second');

    await appAddress.back();

    await waitFor(() => expect(page.location.search).toBe('?tab=first'));
  });

  test('the page is handed the same settings when the app draws again', () => {
    const handed = new Set<Environment>();
    const Reader: FC = () => {
      const settings = useEnvironment();
      useEffect(() => void handed.add(settings), [settings]);
      return null;
    };
    const {rerender} = render(<TestApp environment={{aicDomain: 'https://a-museum.test'}}><Reader/></TestApp>);

    rerender(<TestApp environment={{aicDomain: 'https://a-museum.test'}}><Reader/></TestApp>);

    expect([...handed].map(({aicDomain}) => aicDomain)).toEqual(['https://a-museum.test']);
  });

  test('the probes outlive an error no page catches', async () => {
    const boom = new Error('boom');
    const Boom: FC = () => {
      throw boom;
    };
    const caught: unknown[] = [];

    render(<TestApp at="/nowhere"><Route path="/nowhere" element={<Boom/>}/></TestApp>,
      {onCaughtError: error => caught.push(error)});

    expect(await appErrors.reported()).toEqual(['boom']);
    expect(appAddress.path()).toHaveTextContent('/nowhere');
  });

  test("an error no page catches reaches the test's error handler", async () => {
    const boom = new Error('boom');
    const Boom: FC = () => {
      throw boom;
    };
    const caught: unknown[] = [];

    render(<TestApp at="/nowhere"><Route path="/nowhere" element={<Boom/>}/></TestApp>,
      {onCaughtError: error => caught.push(error)});

    await appErrors.reported();
    expect(caught).toEqual([boom]);
  });
});
