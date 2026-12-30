import {TestApp} from '@__test_support/TestApp';
import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/appAddress';
import {Paths} from '@navigation';
import {aUser, setupUsersResponse} from '@components/roster/__test_support';
import {userMenu} from '@pages/Users/UsersTable/__test_support';
import {userInformation} from '../../UserInformation/__test_support';
import {profile} from '@components/roster';

describe('the row menu', () => {
  test('the menu offers every row action', async () => {
    setupUsersResponse([aUser(), aUser()]);
    render(<TestApp at={Paths.users}/>);

    const toggle = await userMenu.openTheFirst();

    expect(userMenu.actions(toggle)).toEqual(['View', 'Edit', 'Clone']);
    expect(userMenu.removal(toggle)).toBeInTheDocument();
  });

  test('following Edit in a person\'s actions closes the actions', async () => {
    const person = aUser();
    setupUsersResponse([person]);
    render(<TestApp at={Paths.users}/>);
    await userMenu.open(profile.fullName(person));
    expect(userMenu.opened(profile.fullName(person))).toBeInTheDocument();

    await userMenu.follow(profile.fullName(person), 'Edit');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('users-mode=edit'));
    expect(userMenu.ifOpen(profile.fullName(person))).not.toBeInTheDocument();
  });

  test('following Clone in a person\'s actions closes the actions', async () => {
    const person = aUser();
    setupUsersResponse([person]);
    render(<TestApp at={Paths.users}/>);
    await userMenu.open(profile.fullName(person));
    expect(userMenu.opened(profile.fullName(person))).toBeInTheDocument();

    await userMenu.follow(profile.fullName(person), 'Clone');

    await userInformation.showing(person);
    expect(userMenu.ifOpen(profile.fullName(person))).not.toBeInTheDocument();
  });
});
