import {environment} from '@transport';
import {calendarDay} from '@components/dates';
import {dayWritten} from '@components/dates/__test_support';
import {usersApi} from '../usersServer';
import {standInRoster, someUsers} from '../__test_support';
import {serverSync} from '../serverSync';
import {usersActions} from '../usersActions';
import {usersSelectors} from '../usersSelectors';
import {usersStore} from '../usersStore';
import {arrangements} from '@components/DragSortableTable/model';
import {User} from '../profile';

const server = {
  usersDomain: environment.usersDomain, dayOf: (moment: number) => calendarDay.of(moment, 'UTC')
};

describe('the users store', () => {
  const [first, second, third] = someUsers;
  const openedStore = async (roster: readonly User[] = someUsers) => {
    standInRoster.lists([...roster]);
    const store = usersStore(serverSync(usersApi(server), () => undefined));
    store.dispatch(usersActions.opened());
    await vi.waitFor(() => expect(store.state.users).toHaveLength(roster.length));
    return store;
  };

  it('holds the roster as the backend answers it', () => {
    const store = usersStore();

    store.dispatch(usersActions.usersArrived({users: someUsers}));

    expect(store.state.users).toEqual(someUsers);
  });

  it('an add waits while the roster has not arrived', () => {
    const store = usersStore();

    expect(usersSelectors.addWaits(store.state)).toBe(true);
  });

  it('an add can go once the roster has arrived', () => {
    const store = usersStore();

    store.dispatch(usersActions.usersArrived({users: []}));

    expect(usersSelectors.addWaits(store.state)).toBe(false);
  });

  it('an add can go once the roster has been refused', () => {
    const store = usersStore();

    store.dispatch(usersActions.rosterRefused());

    expect(usersSelectors.addWaits(store.state)).toBe(false);
  });

  it('an add still waits when the users server could not be reached', () => {
    const store = usersStore();

    store.dispatch(usersActions.serverNotReached());

    expect(usersSelectors.addWaits(store.state)).toBe(true);
  });

  it('should hold adds again when the users server is lost after the roster was refused', () => {
    const store = usersStore();
    store.dispatch(usersActions.rosterRefused());

    store.dispatch(usersActions.serverNotReached());

    expect(usersSelectors.addWaits(store.state)).toBe(true);
  });

  it('a server reached after it was unreachable leaves the roster waiting, not unreachable', () => {
    const store = usersStore();
    store.dispatch(usersActions.serverNotReached());

    store.dispatch(usersActions.opened());

    expect(store.state.rosterRequest).toBe('waiting');
  });

  it('an add waits while another is in flight', async () => {
    const store = await openedStore();
    standInRoster.holdsAdds();

    store.dispatch(usersActions.userAdded({user: first}));

    expect(usersSelectors.addWaits(store.state)).toBe(true);
  });

  it('an add dispatched before the roster arrives never reaches the backend', async () => {
    const {id: _early, ...early} = second;
    const {id: _late, ...late} = third;
    const adds = standInRoster.hearsAdds();
    const store = usersStore(serverSync(usersApi(server), () => undefined));
    store.dispatch(usersActions.userAdded({user: early}));
    store.dispatch(usersActions.usersArrived({users: someUsers}));

    store.dispatch(usersActions.userAdded({user: late}));

    await vi.waitFor(() => expect(adds()).toHaveLength(1));
    expect(adds()).toMatchObject([{person: {firstName: late.person.firstName}}]);
  });

  it('a row moved to a new seat stays there when the roster arrives again', () => {
    const store = usersStore();
    const ids = someUsers.map(({id}) => id);
    store.dispatch(usersActions.usersArrived({users: someUsers}));

    store.dispatch(arrangements.rowMoved({row: first.id, to: 2, standing: ids}));
    store.dispatch(usersActions.usersArrived({users: someUsers}));

    expect(usersSelectors.users(dayWritten('2026-12-30'))(store.state).map(({id}) => id)).toEqual([ids[1], ids[2], first.id, ...ids.slice(3)]);
  });

  it('opening fills the roster with everyone the backend has', async () => {
    standInRoster.lists(someUsers);
    const store = usersStore(serverSync(usersApi(server), () => undefined));

    store.dispatch(usersActions.opened());

    await vi.waitFor(() =>
      expect(store.state.users.map(({id}) => id)).toEqual(someUsers.map(({id}) => id)));
  });

  it('adding a user sends the backend who they are, and holds the roster it answers', async () => {
    const store = await openedStore();
    const {id: _id, ...newcomer} = someUsers[2];
    const sent = standInRoster.takesAdd([...someUsers, {...newcomer, id: 'newcomer'}]);

    store.dispatch(usersActions.userAdded({user: newcomer}));

    await vi.waitFor(() => expect(usersSelectors.withId('newcomer')(store.state).isNothing).toBe(false));
    expect(sent()).toMatchObject({person: {firstName: newcomer.person.firstName}, homeAddress: newcomer.homeAddress});
  });

  it('a second add while one is in flight reaches the backend once', async () => {
    const store = await openedStore();
    const {id: _id, ...newcomer} = third;
    const adds = standInRoster.holdsAdds([...someUsers, {...newcomer, id: 'newcomer'}]);
    store.dispatch(usersActions.userAdded({user: newcomer}));
    store.dispatch(usersActions.userAdded({user: newcomer}));

    adds.answer();

    await vi.waitFor(() => expect(usersSelectors.confirmedAdds(store.state)).toBe(1));
    expect(adds.heard()).toBe(1);
  });

  it('a user is found by id in the roster', async () => {
    const store = await openedStore();

    expect(usersSelectors.withId(first.id)(store.state).map(({id}) => id).orNull()).toBe(first.id);
  });

  it('a user found by id shows the friends the roster now has', async () => {
    const store = await openedStore();
    standInRoster.takesUpdate(first.id, [{...first, friends: [second.id]}, ...someUsers.slice(1)]);

    store.dispatch(usersActions.friendAdded({userId: first.id, friendId: second.id}));

    await vi.waitFor(() =>
      expect(usersSelectors.withId(first.id)(store.state).map(({friends}) => friends).orNull()).toEqual([second.id]));
  });

  it('an added friend sends the backend the person as the roster has them, with the friend after the ones they had', async () => {
    const store = await openedStore([{...first, friends: [third.id]}, second, third]);
    const sent = standInRoster.takesUpdate(first.id, someUsers);

    store.dispatch(usersActions.friendAdded({userId: first.id, friendId: second.id}));

    await vi.waitFor(() => expect(sent()).toMatchObject({id: first.id, friends: [third.id, second.id]}));
  });

  it('a removed friend sends the backend the person as the roster has them, without that friend', async () => {
    const store = await openedStore([{...first, friends: [second.id, third.id]}, second, third]);
    const sent = standInRoster.takesUpdate(first.id, someUsers);

    store.dispatch(usersActions.friendRemoved({userId: first.id, friendId: second.id}));

    await vi.waitFor(() => expect(sent()).toMatchObject({id: first.id, friends: [third.id]}));
  });

  it('no id finds no user', () => {
    expect(usersSelectors.withId(undefined)(usersStore().state).isNothing).toBe(true);
  });

  it('a removed user leaves the roster the backend answers', async () => {
    const store = await openedStore();
    standInRoster.takesRemoval(second.id, someUsers.filter(user => user.id !== second.id));

    store.dispatch(usersActions.userRemoved({user: second}));

    await vi.waitFor(() => expect(usersSelectors.withId(second.id)(store.state).isNothing).toBe(true));
  });

  it('an update sends the backend the friends the roster already holds', async () => {
    const befriended = {...first, friends: [second.id]};
    standInRoster.lists([befriended, ...someUsers.slice(1)]);
    const store = usersStore(serverSync(usersApi(server), () => undefined));
    store.dispatch(usersActions.opened());
    await vi.waitFor(() =>
      expect(usersSelectors.withId(first.id)(store.state).map(({friends}) => friends).orNull()).toEqual([second.id]));
    const sent = standInRoster.takesUpdate(first.id, [befriended, ...someUsers.slice(1)]);

    store.dispatch(usersActions.userUpdated({...first, person: {...first.person, firstName: 'Renamed'}}));

    await vi.waitFor(() => expect(sent()).toMatchObject({person: {firstName: 'Renamed'}, friends: [second.id]}));
  });
});
