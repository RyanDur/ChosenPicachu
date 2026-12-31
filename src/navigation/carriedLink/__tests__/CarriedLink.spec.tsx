import {render, waitFor} from '@testing-library/react';
import {Route} from 'react-router';
import {appAddress} from '@__test_support/appAddress';
import {TestApp} from '@__test_support/TestApp';
import {Paths} from '@navigation';
import {CarriedLink} from '@navigation/carriedLink';
import {carriedLink} from '@navigation/carriedLink/__test_support/carriedLink';

describe('a carried link', () => {
  test('should keep a link within the reader’s own page free of the place they are on', async () => {
    const menuPartPath = `${Paths.demos}tables/menu/`;
    render(<TestApp at={`${menuPartPath}?demos-world=vanilla`}>
      <CarriedLink to="#the-grip">the grip</CarriedLink>
    </TestApp>);

    await carriedLink.follow('the grip');

    await waitFor(() => expect(appAddress.fragment()).toBe('#the-grip'));
    expect(appAddress.path()).toHaveTextContent(new RegExp(`^${menuPartPath}$`));
    expect(appAddress.search()).toHaveTextContent(/^\?demos-world=vanilla$/);
  });

  test('should keep another section’s place on a link to a different page', async () => {
    render(
      <TestApp at={`${Paths.record}?practice-place=behavior`}>
        <Route path={Paths.record} element={<CarriedLink to={Paths.demos}>The Demos</CarriedLink>}/>
        <Route path={Paths.demos} element={<p>the Demos</p>}/>
      </TestApp>
    );

    await carriedLink.follow('The Demos');

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(new RegExp(`^${Paths.demos}$`)));
    expect(appAddress.search()).toHaveTextContent(/[?&]practice-place=behavior(&|$)/);
  });

  test('should leave behind the choices it is told to, and keep the rest', async () => {
    render(<TestApp at={`${Paths.games}?games-tab=friends&games-details=hidden`}>
      <CarriedLink to={Paths.games} leaving={['games-tab']}>Games</CarriedLink>
    </TestApp>);

    await carriedLink.follow('Games');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?games-details=hidden$/));
  });

  test('should set a choice in the place it has in the address', async () => {
    render(<TestApp at={`${Paths.games}?games-tab=friends&games-details=hidden`}>
      <CarriedLink to={`${Paths.games}?games-tab=chess`}>Chess</CarriedLink>
    </TestApp>);

    await carriedLink.follow('Chess');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?games-tab=chess&games-details=hidden$/));
  });

  test('should keep the place of a choice it is told to leave behind and sets again', async () => {
    render(<TestApp at={`${Paths.games}?games-tab=friends&games-friends-page=2&games-details=hidden`}>
      <CarriedLink to={`${Paths.games}?games-tab=chess`} leaving={['games-tab', 'games-friends-page']}>Chess</CarriedLink>
    </TestApp>);

    await carriedLink.follow('Chess');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?games-tab=chess&games-details=hidden$/));
  });
});
