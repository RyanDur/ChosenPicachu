import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Route} from 'react-router';
import {appAddress} from '@__test_support/address';
import {TestApp} from '@__test_support/TestApp';
import {Paths} from '@navigation';
import {CarriedLink} from '@navigation/carried-link';

describe('a carried link', () => {
  test('should keep a link within the reader’s own page free of the place they are on', async () => {
    const onTheMenuPart = `${Paths.demos}tables/menu/`;
    render(<TestApp at={`${onTheMenuPart}?demos-world=vanilla`}><CarriedLink to="#the-grip">the grip</CarriedLink></TestApp>);

    expect(await screen.findByRole('link', {name: 'the grip'}))
      .toHaveAttribute('href', `${onTheMenuPart}?demos-world=vanilla#the-grip`);
  });

  test('should keep another section’s place on a link to a different page', async () => {
    render(
      <TestApp at={`${Paths.record}?practice-place=behavior`}>
        <Route path={Paths.record} element={<CarriedLink to={Paths.demos}>The Demos</CarriedLink>}/>
        <Route path={Paths.demos} element={<p>the Demos</p>}/>
      </TestApp>
    );

    await userEvent.click(await screen.findByRole('link', {name: 'The Demos'}));

    await waitFor(() => expect(appAddress.path()).toHaveTextContent(Paths.demos));
    expect(appAddress.search()).toHaveTextContent(/[?&]practice-place=behavior(&|$)/);
  });
});
