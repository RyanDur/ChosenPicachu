import {Paths} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {site} from '@pages/__test_support';
import {appAddress} from '@__test_support/appAddress';
import {heldClock} from '@__test_support/heldClock';
import {render, waitFor} from '@testing-library/react';
import {createSearchParams} from 'react-router';
import {profile} from '@components/roster';
import {
  anAddress,
  aUser,
  setupUserAddedResponse,
  setupUserRemovedResponse,
  setupUsersAnswering,
  setupUsersResponse,
  setupUserUpdatedResponse,
  userAddRefused,
  userAddsHeard,
  userAddsHeld,
  userRemovalHeld,
  userRemovalRefused,
  userUpdateRefused,
  usersUnreachable,
  lentLater,
  lentToThePage,
  noWorkersOnThePage,
  rosterAsksHeard,
  rosterRefused,
  workersContainer
} from '@components/roster/__test_support';
import {userInformation} from '../UserInformation/__test_support';
import {friendsList} from '../UsersTable/FriendsList/__test_support';
import {usersPage} from '../__test_support';
import {usersTable} from '@pages/Users/UsersTable/__test_support';
import {openings} from '../openings';

const aServerStillUnreachableAfterTheWait = async () => {
  heldClock.hold();
  onTestFinished(() => {
    vi.useRealTimers();
  });
  const container = workersContainer();
  setupUsersResponse([aUser()]);
  render(<TestApp at={Paths.users} environment={lentToThePage(container)}/>);
  await usersPage.waitsOut(10_000);
  await usersPage.says('the users server could not be reached');
  return container;
};

const aCloneTypedIntoWhileAnotherAddIsHeld = async () => {
  const kai = aUser();
  const aiko = aUser({work: 'home'});
  setupUsersResponse([kai]);
  const adds = userAddsHeld([kai, aiko]);
  render(<TestApp at={Paths.users}/>);
  await userInformation.addWhoWorksFromHome(aiko);
  await usersTable.clone(profile.fullName(kai));
  await userInformation.showing(kai);
  await userInformation.typeInto('First Name', ' typed');
  return {kai, aiko, adds};
};

describe('the users page', () => {
  test('a users backend that cannot be reached says so', async () => {
    usersUnreachable();

    render(<TestApp at={Paths.users}/>);

    expect(await usersPage.says('the users server could not be reached')).toBeInTheDocument();
  });

  test('the roster is asked for only once the users server takes control of the page', async () => {
    const container = workersContainer();
    const asks = rosterAsksHeard([aUser()], container.controlled);
    render(<TestApp at={Paths.users} environment={lentToThePage(container)}/>);
    await waitFor(() => expect(container.registered()).toBe(1));

    container.takeControl();
    await usersTable.roster();

    expect(asks()).toEqual([true]);
  });

  test('a users server that takes control after the wait takes down the could-not-be-reached banner', async () => {
    const container = await aServerStillUnreachableAfterTheWait();

    container.takeControl();
    await usersTable.roster();

    expect(usersPage.alertIfAny()).not.toBeInTheDocument();
  });

  test('a reader who leaves while the server is unreachable finds no such banner on coming back to it in control', async () => {
    const container = await aServerStillUnreachableAfterTheWait();
    await site.followRail('Practice');
    container.takeControl();

    await site.followRail('Users');
    await usersTable.roster();

    expect(usersPage.alertIfAny()).not.toBeInTheDocument();
  });

  test('a reader who leaves while the server is unreachable should not be told so on the next page', async () => {
    await aServerStillUnreachableAfterTheWait();

    await site.followRail('Practice');
    await site.arrivedAt('Practice');

    await waitFor(() => expect(usersPage.alertIfAny()).not.toBeInTheDocument());
  });

  test('a browser without service workers says the users server could not be reached, and Add waits', async () => {
    setupUsersResponse([aUser()]);

    render(<TestApp at={Paths.users} environment={noWorkersOnThePage}/>);

    expect(await usersPage.says('the users server could not be reached')).toBeInTheDocument();
    expect(userInformation.addButton()).toHaveAttribute('aria-disabled', 'true');
  });

  test('a request that could not reach the server leaves no such banner once the server takes control', async () => {
    heldClock.hold();
    onTestFinished(() => {
      vi.useRealTimers();
    });
    usersUnreachable();
    const page = lentLater();
    page.lend(workersContainer({controlled: true}));
    render(<TestApp at={Paths.users} environment={page.environment}/>);
    await usersPage.says('the users server could not be reached');
    await site.followRail('Practice');
    const container = workersContainer();
    page.lend(container);
    setupUsersResponse([aUser()]);
    await site.followRail('Users');
    await usersPage.waitsOut(10_000);

    container.takeControl();
    await usersTable.roster();

    expect(usersPage.alertIfAny()).not.toBeInTheDocument();
  });

  test('a users server that cannot take control of the page says it could not be reached', async () => {
    const container = workersContainer({registering: Promise.reject(new Error('refused'))});
    setupUsersResponse([aUser()]);

    render(<TestApp at={Paths.users} environment={lentToThePage(container)}/>);

    expect(await usersPage.says('the users server could not be reached')).toBeInTheDocument();
  });

  describe('ranking the users', () => {
    it('the roster is a named table in a named region', async () => {
      setupUsersResponse([aUser()]);
      render(<TestApp at={Paths.users}/>);
      await usersTable.roster();

      expect(usersTable.titled('User candidates')).toBeInTheDocument();
      expect(usersPage.region('User Candidates')).toBeInTheDocument();
    });

    it('a person without a birthday shows no age', async () => {
      const ageless = aUser();
      setupUsersResponse([{...ageless, person: {...ageless.person, dateOfBirth: undefined}}]);
      render(<TestApp at={Paths.users}/>);

      expect(await usersTable.rowOf(profile.fullName(ageless))).not.toHaveTextContent(/old/);
    });

    it('a birthday the backend cannot spell shows no age', async () => {
      const user = aUser();
      setupUsersAnswering([{...user, person: {...user.person, dateOfBirth: 'yesterday'}}]);
      render(<TestApp at={Paths.users}/>);

      expect(await usersTable.rowOf(profile.fullName(user))).not.toHaveTextContent(/old/);
    });

    it('sorting works-from-home ascending puts every No before every Yes', async () => {
      setupUsersResponse([aUser(), aUser({work: 'home'}), aUser(), aUser({work: 'home'})]);
      render(<TestApp at={Paths.users}/>);
      await usersTable.roster();

      await usersTable.sortWorksFromHome('ascending');

      expect(usersTable.worksFromHomeColumn()).toContain('Yes');
      expect(usersTable.worksFromHomeColumn()).toContain('No');
      expect(usersTable.worksFromHomeColumn())
        .toEqual([...usersTable.worksFromHomeColumn()].sort((left, right) => left.localeCompare(right)));
    });

    it('every row can be lifted by its grip', async () => {
      setupUsersResponse([aUser(), aUser(), aUser()]);
      render(<TestApp at={Paths.users}/>);
      await usersTable.roster();

      expect(usersTable.grips()).toHaveLength(3);
    });

    it('a person moved down a row stands below their neighbor, and the move is said by name', async () => {
      const kai = aUser();
      setupUsersResponse([kai, aUser(), aUser()]);
      render(<TestApp at={Paths.users}/>);
      const [first, second, third] = await usersTable.roster();

      await usersTable.moveByKey(profile.fullName(kai), '{ArrowDown}');

      expect(usersTable.names()).toEqual([second, first, third]);
      expect(usersTable.moveReport()).toHaveTextContent(`${profile.fullName(kai)} moved to 2 of 3`);
    });

    it('a column is resized from one handle', async () => {
      setupUsersResponse([aUser()]);
      render(<TestApp at={Paths.users}/>);
      await usersTable.roster();

      expect(usersTable.resizeHandles('home-city')).toHaveLength(1);
      expect(usersTable.resizeHandles('age')).toHaveLength(1);
    });

    it('a column offers a sort menu only where ranking means something', async () => {
      setupUsersResponse([aUser()]);
      render(<TestApp at={Paths.users}/>);
      await usersTable.roster();

      expect(usersTable.sortMenu('age')).toBeVisible();
      expect(usersTable.sortMenu('full-name')).not.toBeInTheDocument();
      expect(usersTable.sortMenu('home-city')).not.toBeInTheDocument();
      expect(usersTable.sortMenu('friends')).not.toBeInTheDocument();
    });
  });

  describe('adding a user', () => {
    it('Add says it cannot save yet while the roster has not arrived', async () => {
      const container = workersContainer();
      setupUsersResponse([aUser()]);

      render(<TestApp at={Paths.users} environment={lentToThePage(container)}/>);
      await waitFor(() => expect(container.registered()).toBe(1));

      expect(userInformation.addButton()).toHaveAttribute('aria-disabled', 'true');
    });

    it('an Add pressed before the roster arrives sends nothing', async () => {
      const container = workersContainer();
      setupUsersResponse([aUser()]);
      const adds = userAddsHeard();
      render(<TestApp at={Paths.users} environment={lentToThePage(container)}/>);
      await waitFor(() => expect(container.registered()).toBe(1));
      await userInformation.addWhoWorksFromHome(aUser({work: 'home'}));

      container.takeControl();
      await usersTable.roster();

      expect(adds()).toEqual([]);
    });

    it('an Add pressed after the roster was refused is sent', async () => {
      rosterRefused();
      const adds = userAddsHeard();
      render(<TestApp at={Paths.users}/>);
      await usersPage.says('the users server is having trouble');

      await userInformation.addWhoWorksFromHome(aUser({work: 'home'}));

      await waitFor(() => expect(adds()).toHaveLength(1));
    });

    it('an edit address for someone not in the roster opens the form to add, not to update', async () => {
      setupUsersResponse([aUser()]);

      render(<TestApp at={openings.at('nobody', 'edit')}/>);
      await usersTable.roster();

      expect(userInformation.addButton()).toBeVisible();
      expect(userInformation.updateButtonIfAny()).not.toBeInTheDocument();
    });

    it('Clone from a person open to edit opens the form to add a copy, not to edit', async () => {
      const kai = aUser();
      const aiko = aUser();
      setupUsersResponse([kai, aiko]);
      render(<TestApp at={openings.at(kai.id, 'edit')}/>);
      await usersTable.roster();

      await usersTable.clone(profile.fullName(aiko));

      expect(userInformation.addButton()).toBeVisible();
      expect(userInformation.field('First Name')).toHaveDisplayValue(aiko.person.firstName);
    });

    it('Clone keeps everything else the address holds, and names no mode', async () => {
      const kai = aUser();
      const aiko = aUser();
      setupUsersResponse([kai, aiko]);
      render(<TestApp at={`${Paths.users}?demos-world=vanilla&${createSearchParams({id: kai.id, mode: 'edit'})}`}/>);
      await usersTable.roster();

      await usersTable.clone(profile.fullName(aiko));

      await waitFor(() => expect(appAddress.shown())
        .toBe(`${Paths.users}?demos-world=vanilla&${createSearchParams({'users-id': aiko.id})}`));
    });

    it('Edit carries everything else the address holds', async () => {
      const kai = aUser();
      setupUsersResponse([kai]);
      render(<TestApp at={`${Paths.users}?demos-world=vanilla`}/>);
      await usersTable.roster();

      await usersTable.edit(profile.fullName(kai));

      await waitFor(() => expect(appAddress.search())
        .toHaveTextContent(`?demos-world=vanilla&${createSearchParams({'users-id': kai.id, 'users-mode': 'edit'})}`));
    });

    it('an address saved with the old names for the user and the mode reads with the new names', async () => {
      const kai = aUser();
      setupUsersResponse([kai]);
      render(<TestApp at={`${Paths.users}?${createSearchParams({id: kai.id, mode: 'edit'})}`}/>);

      await waitFor(() => expect(appAddress.search())
        .toHaveTextContent(`?${createSearchParams({'users-id': kai.id, 'users-mode': 'edit'})}`));
    });

    it('an address saved with the old names for the user and the mode opens that user to edit', async () => {
      const kai = aUser();
      setupUsersResponse([kai]);
      render(<TestApp at={`${Paths.users}?${createSearchParams({id: kai.id, mode: 'edit'})}`}/>);
      await usersTable.roster();

      expect(userInformation.updateButtonIfAny()).toBeVisible();
    });

    it('Add New User from a person open to view opens an empty form to add', async () => {
      const kai = aUser();
      setupUsersResponse([kai]);
      render(<TestApp at={openings.at(kai.id, 'view')}/>);
      await usersTable.roster();

      await usersTable.startANewUser();

      expect(userInformation.addButton()).toBeVisible();
      expect(userInformation.field('First Name')).toHaveDisplayValue('');
    });

    it('Clone opens the form to add a copy of the person', async () => {
      const kai = aUser();
      setupUsersResponse([kai]);
      render(<TestApp at={Paths.users}/>);
      await usersTable.roster();

      await usersTable.clone(profile.fullName(kai));

      expect(userInformation.addButton()).toBeVisible();
      expect(userInformation.field('First Name')).toHaveDisplayValue(kai.person.firstName);
    });

    it('adding a user who works from home sends the backend home as their work', async () => {
      const aiko = aUser({work: 'home'});
      setupUsersResponse([aUser()]);
      const sent = setupUserAddedResponse([]);
      render(<TestApp at={Paths.users}/>);

      await userInformation.addWhoWorksFromHome(aiko);

      await waitFor(() => expect(sent()).toMatchObject({work: 'home'}));
    });

    it('a person the backend cannot take says so, and the roster stands', async () => {
      const standing = aUser();
      setupUsersResponse([standing]);
      userAddRefused();
      render(<TestApp at={Paths.users}/>);
      await usersTable.roster();

      await userInformation.addWhoWorksFromHome(aUser({work: 'home'}));

      expect(await usersPage.says('the users server is having trouble')).toBeInTheDocument();
      expect(usersTable.names()).toEqual([profile.fullName(standing)]);
    });

    it('a refused add keeps what the reader typed', async () => {
      const aiko = aUser({work: 'home'});
      setupUsersResponse([aUser()]);
      userAddRefused();
      render(<TestApp at={Paths.users}/>);
      await usersTable.roster();

      await userInformation.addWhoWorksFromHome(aiko);

      expect(await usersPage.says('the users server is having trouble')).toBeInTheDocument();
      expect(userInformation.field('First Name')).toHaveDisplayValue(aiko.person.firstName);
    });

    it('after a refused add, Add sends the user again', async () => {
      const aiko = aUser({work: 'home'});
      setupUsersResponse([]);
      userAddRefused();
      render(<TestApp at={Paths.users}/>);
      await userInformation.addWhoWorksFromHome(aiko);
      await usersPage.says('the users server is having trouble');
      setupUserAddedResponse([aiko]);

      await userInformation.add();

      expect(await usersTable.rowOf(profile.fullName(aiko))).toBeInTheDocument();
    });

    it('an edit under way survives another user\'s confirmed add', async () => {
      const kai = aUser();
      const aiko = aUser({work: 'home'});
      setupUsersResponse([kai]);
      const adds = userAddsHeld([kai, aiko]);
      render(<TestApp at={Paths.users}/>);
      await userInformation.addWhoWorksFromHome(aiko);
      await usersTable.edit(profile.fullName(kai));
      await userInformation.showing(kai);
      await userInformation.typeInto('First Name', ' typed');

      adds.answer();

      await usersTable.rowOf(profile.fullName(aiko));
      expect(userInformation.field('First Name')).toHaveDisplayValue(`${kai.person.firstName} typed`);
    });

    it('a clone under way survives another user\'s confirmed add', async () => {
      const {kai, aiko, adds} = await aCloneTypedIntoWhileAnotherAddIsHeld();

      adds.answer();

      await usersTable.rowOf(profile.fullName(aiko));
      expect(userInformation.field('First Name')).toHaveDisplayValue(`${kai.person.firstName} typed`);
    });

    it('a clone added while another add is in flight keeps what the reader typed', async () => {
      const {kai, aiko, adds} = await aCloneTypedIntoWhileAnotherAddIsHeld();
      await userInformation.add();

      adds.answer();

      await usersTable.rowOf(profile.fullName(aiko));
      expect(userInformation.field('First Name')).toHaveDisplayValue(`${kai.person.firstName} typed`);
    });

    it('a reader who follows the Users link while adding keeps what they typed', async () => {
      setupUsersResponse([aUser()]);
      render(<TestApp at={Paths.users}/>);
      await usersTable.roster();
      await userInformation.typeInto('First Name', 'Aiko');

      await site.followRail('Users');

      expect(userInformation.field('First Name')).toHaveDisplayValue('Aiko');
    });
  });

  describe('viewing a user', () => {
    const jo = aUser({dateOfBirth: new Date(1984, 5, 2)});

    beforeEach(async () => {
      setupUsersResponse([jo]);
      render(<TestApp at={openings.at(jo.id, 'view')}/>);
      await userInformation.showing(jo);
    });

    test('viewing a user shows their details in the form', () => {
      expect(userInformation.field('Last Name')).toHaveDisplayValue(jo.person.lastName);
    });

    test('a user born on a day shows that day', () => {
      expect(userInformation.field('Date Of Birth')).toHaveDisplayValue('1984-06-02');
    });

    test('the form cannot be typed into', () => {
      expect(userInformation.field('First Name')).toHaveAttribute('readonly');
    });

    test('the date of birth reads as text that cannot be changed', () => {
      expect(userInformation.field('Date Of Birth')).toHaveAttribute('type', 'text');
      expect(userInformation.field('Date Of Birth')).toHaveAttribute('readonly');
    });

    test('the state reads as a field that cannot be chosen', () => {
      expect(userInformation.addressField('home', 'State')).toHaveRole('textbox');
      expect(userInformation.addressField('home', 'State')).toHaveAttribute('readonly');
    });

    test('the avatar cannot be rerolled', () => {
      expect(userInformation.avatar()).toBeDisabled();
    });

    it('viewing a user offers a door to add another', () => {
      expect(usersTable.addNewUser()).toBeInTheDocument();
    });

    it('viewing a user offers a door to edit them', () => {
      expect(userInformation.editLink()).toBeInTheDocument();
    });
  });

  describe('editing a user', () => {
    const kai = aUser({work: 'home', dateOfBirth: new Date(1984, 5, 2)});

    beforeEach(async () => {
      setupUsersResponse([kai]);
      render(<TestApp at={openings.at(kai.id, 'edit')}/>);
      await userInformation.showing(kai);
    });

    it('should populate the form', () => {
      expect(userInformation.field('First Name')).toHaveDisplayValue(kai.person.firstName);
      expect(userInformation.field('Last Name')).toHaveDisplayValue(kai.person.lastName);
    });

    test('editing a user offers no door to add another', () => {
      expect(usersTable.addNewUserIfAny()).not.toBeInTheDocument();
    });

    test('the date of birth is picked from a date field', () => {
      expect(userInformation.field('Date Of Birth')).toHaveAttribute('type', 'date');
    });

    test('a user born on a day shows that day', () => {
      expect(userInformation.field('Date Of Birth')).toHaveDisplayValue('1984-06-02');
    });

    test('a user who works from home finds Same as Home ticked', () => {
      expect(userInformation.sameAsHome()).toBeChecked();
    });

    test('the state is chosen from a list', () => {
      expect(userInformation.addressField('home', 'State')).toHaveRole('combobox');
    });

    it('should be able to reset the form to the original information', async () => {
      await userInformation.typeInto('First Name', ' with more text');

      expect(userInformation.field('First Name')).toHaveDisplayValue(`${kai.person.firstName} with more text`);

      await userInformation.reset();

      expect(userInformation.field('First Name')).toHaveDisplayValue(kai.person.firstName);
    });

    it('canceling an edit returns to viewing the user', async () => {
      await userInformation.cancel();
      expect(appAddress.shown()).toContain('users-mode=view');
    });

    test('canceling an edit shows the user as stored', async () => {
      await userInformation.typeInto('First Name', ' unsaved');

      await userInformation.cancel();

      await waitFor(() => expect(userInformation.field('First Name')).toHaveDisplayValue(kai.person.firstName));
    });

    test('a refused update keeps what the reader typed', async () => {
      userUpdateRefused(kai.id);
      await userInformation.typeInto('First Name', ' typed');

      await userInformation.update();

      expect(await usersPage.says('the users server is having trouble')).toBeInTheDocument();
      expect(userInformation.field('First Name')).toHaveDisplayValue(`${kai.person.firstName} typed`);
    });
  });

  test('editing a user with a work address shows that address', async () => {
    const work = anAddress();
    const person = aUser({work});
    setupUsersResponse([person]);

    render(<TestApp at={openings.at(person.id, 'edit')}/>);
    await userInformation.showing(person);

    expect(userInformation.addressField('work', 'Street')).toHaveValue(work.streetAddress);
  });

  test('Update sends the backend the work address the user already had', async () => {
    const work = anAddress();
    const person = aUser({work});
    setupUsersResponse([person]);
    const sent = setupUserUpdatedResponse(person.id, [person]);
    render(<TestApp at={openings.at(person.id, 'edit')}/>);
    await userInformation.showing(person);

    await userInformation.update();

    await waitFor(() => expect(sent()).toMatchObject({work}));
  });

  test('Update sends the backend the birthday and the home address the reader left as they were', async () => {
    const person = aUser();
    setupUsersResponse([person]);
    const sent = setupUserUpdatedResponse(person.id, [person]);
    render(<TestApp at={openings.at(person.id, 'edit')}/>);
    await userInformation.showing(person);

    await userInformation.typeInto('Last Name', ' Jr');
    await userInformation.update();

    await waitFor(() => expect(sent()).toMatchObject({
      person: {dateOfBirth: person.person.dateOfBirth?.toISOString()}, homeAddress: person.homeAddress
    }));
  });

  test('an updated user shows their new name in the roster', async () => {
    const user = aUser();
    setupUsersResponse([user]);
    setupUserUpdatedResponse(user.id, [{...user, person: {...user.person, lastName: `${user.person.lastName} Jr`}}]);
    render(<TestApp at={openings.at(user.id, 'edit')}/>);
    await userInformation.showing(user);

    await userInformation.typeInto('Last Name', ' Jr');
    await userInformation.update();

    expect(await usersTable.rowOf(`${profile.fullName(user)} Jr`)).toBeInTheDocument();
  });

  test('a removed user leaves the roster', async () => {
    const person = aUser();
    setupUsersResponse([person]);
    setupUserRemovedResponse(person.id, []);
    render(<TestApp at={Paths.users}/>);

    await usersTable.remove(profile.fullName(person));

    await waitFor(() => expect(usersTable.names()).not.toContain(profile.fullName(person)));
  });

  test('a person the backend cannot remove stays in the roster, and the page says so', async () => {
    const person = aUser();
    setupUsersResponse([person]);
    userRemovalRefused(person.id);
    render(<TestApp at={Paths.users}/>);
    await usersTable.roster();

    await usersTable.remove(profile.fullName(person));

    expect(await usersPage.says('the users server is having trouble')).toBeInTheDocument();
    expect(usersTable.names()).toContain(profile.fullName(person));
  });

  test('removing the chosen user clears them from the address', async () => {
    const person = aUser();
    setupUsersResponse([person]);
    setupUserRemovedResponse(person.id, []);
    render(<TestApp at={openings.at(person.id, 'view')}/>);
    await userInformation.showing(person);

    await usersTable.remove(profile.fullName(person));

    await waitFor(() => expect(appAddress.shown()).not.toContain('id='));
  });

  test('an update leaves the person behind and keeps everything else the address holds', async () => {
    const user = aUser();
    setupUsersResponse([user]);
    setupUserUpdatedResponse(user.id, [{...user, person: {...user.person, lastName: `${user.person.lastName} Jr`}}]);
    render(<TestApp at={`${Paths.users}?demos-world=vanilla&${createSearchParams({id: user.id, mode: 'edit'})}`}/>);
    await userInformation.showing(user);

    await userInformation.typeInto('Last Name', ' Jr');
    await userInformation.update();

    await waitFor(() => expect(appAddress.shown()).toBe(`${Paths.users}?demos-world=vanilla`));
  });

  test('a removal leaves the person behind and keeps everything else the address holds', async () => {
    const person = aUser();
    setupUsersResponse([person]);
    setupUserRemovedResponse(person.id, []);
    render(<TestApp at={`${Paths.users}?demos-world=vanilla&${createSearchParams({id: person.id, mode: 'view'})}`}/>);
    await userInformation.showing(person);

    await usersTable.remove(profile.fullName(person));

    await waitFor(() => expect(appAddress.shown()).toBe(`${Paths.users}?demos-world=vanilla`));
  });

  test('a removal answered after the reader has left the users page leaves them where they went', async () => {
    const person = aUser();
    setupUsersResponse([person]);
    const removal = userRemovalHeld(person.id, []);
    render(<TestApp cameFrom={Paths.home}
      at={`${Paths.users}?demos-world=vanilla&${createSearchParams({id: person.id, mode: 'view'})}`}/>);
    await userInformation.showing(person);
    await usersTable.remove(profile.fullName(person));
    await site.followRail('Practice');
    await site.arrivedAt('Practice');

    removal.answer();
    await removal.rosterAnswered;
    await site.followRail('Record');
    await site.arrivedAt('Record');
    await appAddress.back();

    expect(await site.arrivedAt('Practice')).toBeInTheDocument();
  });

  test('going Back from an edit shows the user as stored', async () => {
    const person = aUser();
    setupUsersResponse([person]);
    render(<TestApp cameFrom={Paths.home} at={openings.at(person.id, 'view')}/>);
    await userInformation.showing(person);
    await userInformation.edit();
    await waitFor(() => expect(appAddress.search()).toHaveTextContent('users-mode=edit'));
    await userInformation.typeInto('First Name', ' unsaved');

    await appAddress.back();

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('users-mode=view'));
    expect(userInformation.field('First Name')).toHaveDisplayValue(person.person.firstName);
  });

  test('a cloned user stands once more in the roster', async () => {
    const person = aUser();
    setupUsersResponse([person]);
    setupUserAddedResponse([{...person, id: 'the clone'}, person]);
    render(<TestApp at={`${Paths.users}?${createSearchParams({id: person.id})}`}/>);
    await userInformation.showing(person);

    await userInformation.add();

    await waitFor(() => expect(usersTable.names().filter(name => name === profile.fullName(person))).toHaveLength(2));
  });

  test("removing a friend in a person's row sends the backend that person without the friend", async () => {
    const vic = aUser({id: 'vic', friends: ['wen']});
    const wen = aUser({id: 'wen', friends: []});
    setupUsersResponse([vic, wen]);
    const sent = setupUserUpdatedResponse(vic.id, [{...vic, friends: []}, wen]);
    render(<TestApp at={Paths.users}/>);
    const vicsRow = await usersTable.rowOf(profile.fullName(vic));

    await friendsList(vicsRow).remove(profile.fullName(wen));

    await waitFor(() => expect(sent()).toMatchObject({id: vic.id, friends: []}));
  });

  test('a friend the backend refuses to remove is reported, and the row keeps the friend', async () => {
    const zed = aUser({id: 'zed', friends: ['amo']});
    const amo = aUser({id: 'amo', friends: []});
    setupUsersResponse([zed, amo]);
    userUpdateRefused(zed.id);
    render(<TestApp at={Paths.users}/>);
    const zedsRow = await usersTable.rowOf(profile.fullName(zed));

    await friendsList(zedsRow).remove(profile.fullName(amo));

    expect(await usersPage.says('the users server is having trouble')).toBeInTheDocument();
    expect(friendsList(zedsRow).removal(profile.fullName(amo))).toBeInTheDocument();
  });

  test('a friend the backend refuses to add is reported, and the row keeps the friends it had', async () => {
    const xia = aUser({id: 'xia', friends: []});
    const yul = aUser({id: 'yul', friends: []});
    setupUsersResponse([xia, yul]);
    userUpdateRefused(xia.id);
    render(<TestApp at={Paths.users}/>);
    const xiasRow = await usersTable.rowOf(profile.fullName(xia));

    await friendsList(xiasRow).add(profile.fullName(yul));

    expect(await usersPage.says('the users server is having trouble')).toBeInTheDocument();
    expect(friendsList(xiasRow).removalIfAny(profile.fullName(yul))).not.toBeInTheDocument();
  });

  test("choosing a friend in a person's row sends the backend that person with the friend added", async () => {
    const tam = aUser({id: 'tam', friends: []});
    const uma = aUser({id: 'uma', friends: []});
    setupUsersResponse([tam, uma]);
    const sent = setupUserUpdatedResponse(tam.id, [{...tam, friends: [uma.id]}, uma]);
    render(<TestApp at={Paths.users}/>);
    const tamsRow = await usersTable.rowOf(profile.fullName(tam));

    await friendsList(tamsRow).add(profile.fullName(uma));

    await waitFor(() => expect(sent()).toMatchObject({id: tam.id, friends: [uma.id]}));
  });
});
