import {TestApp} from '@__test_support/TestApp';
import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {Paths} from '@navigation';
import {aUser, setupUsersResponse} from '@pages/Users/__test_support';
import {rowMenu} from '@pages/Users/__test_support';
import {userForm} from '../UserInformation/__test_support';
import {profile} from '../profile';

describe('the row menu', () => {
  test('the menu offers every row action', async () => {
    setupUsersResponse([aUser(), aUser()]);
    render(<TestApp at={Paths.users}/>);

    const toggle = await rowMenu.openTheFirst();

    expect(rowMenu.actions(toggle)).toEqual(['View', 'Edit', 'Clone']);
    expect(rowMenu.removal(toggle)).toBeInTheDocument();
  });

  test('following Edit in a person\'s actions closes the actions', async () => {
    const person = aUser();
    setupUsersResponse([person]);
    render(<TestApp at={Paths.users}/>);
    await rowMenu.open(profile.fullName(person));
    expect(rowMenu.opened(profile.fullName(person))).toBeInTheDocument();

    await rowMenu.follow(profile.fullName(person), 'Edit');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('users-mode=edit'));
    expect(rowMenu.ifOpen(profile.fullName(person))).not.toBeInTheDocument();
  });

  test('following Clone in a person\'s actions closes the actions', async () => {
    const person = aUser();
    setupUsersResponse([person]);
    render(<TestApp at={Paths.users}/>);
    await rowMenu.open(profile.fullName(person));
    expect(rowMenu.opened(profile.fullName(person))).toBeInTheDocument();

    await rowMenu.follow(profile.fullName(person), 'Clone');

    await userForm.showing(person);
    expect(rowMenu.ifOpen(profile.fullName(person))).not.toBeInTheDocument();
  });
});
