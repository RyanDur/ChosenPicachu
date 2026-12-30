import {render, waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {readerTime} from '@page/pageTime/__test_support';
import {machineZone} from '@__test_support/machineZone';
import {TestApp} from '@__test_support/TestApp';
import {profile, User} from '@components/roster';
import {aUser, standInRoster} from '@components/roster/__test_support';
import {userInformation} from '../UserInformation/__test_support';
import {usersTable} from '../UsersTable/__test_support';
import {openings} from '../openings';

const bornOn = (user: User, dateOfBirth: string) => ({...user, person: {...user.person, dateOfBirth}});

describe('a birthday', () => {
  describe('with the machine in Chicago', () => {
    machineZone.setTo('America/Chicago');

    test('should show the day a server names', async () => {
      const kai = aUser();
      standInRoster.answers([bornOn(kai, '1984-06-02')]);

      render(<TestApp at={openings.at(kai.id, 'view')} time={readerTime.in('America/Chicago')}/>);
      await userInformation.showing(kai);

      expect(userInformation.field('Date Of Birth')).toHaveDisplayValue('1984-06-02');
    });

    test('should show the same day in Los Angeles as it was saved with in Chicago', async () => {
      const kai = aUser();
      standInRoster.answers([kai]);
      const sent = standInRoster.takesUpdate(kai.id, [kai]);
      const {unmount} = render(<TestApp at={openings.at(kai.id, 'edit')} time={readerTime.in('America/Chicago')}/>);
      await userInformation.showing(kai);
      await userInformation.clear('Date Of Birth');
      await userInformation.typeInto('Date Of Birth', '1984-06-02');
      await userInformation.update();
      await waitFor(() => expect(sent()).toBeDefined());
      unmount();
      standInRoster.answers([JSON.parse(JSON.stringify(sent()))]);
      machineZone.movesTo('America/Los_Angeles');

      render(<TestApp at={openings.at(kai.id, 'view')} time={readerTime.in('America/Los_Angeles')}/>);
      await userInformation.showing(kai);

      expect(userInformation.field('Date Of Birth')).toHaveDisplayValue('1984-06-02');
    });
  });

  test('should show the reader’s own day when a server sends a full moment', async () => {
    const kai = aUser();
    standInRoster.answers([bornOn(kai, '1984-06-01T15:00:00.000Z')]);

    render(<TestApp at={openings.at(kai.id, 'view')} time={readerTime.in('Asia/Tokyo')}/>);
    await userInformation.showing(kai);

    expect(userInformation.field('Date Of Birth')).toHaveDisplayValue('1984-06-02');
  });

  test('should be left out when no calendar holds it, and leave the person in the list', async () => {
    const kai = aUser();
    standInRoster.answers([bornOn(kai, '+010000-01-01T00:00:00.000Z')]);

    render(<TestApp at={Paths.users}/>);

    expect(await usersTable.rowOf(profile.fullName(kai))).not.toHaveTextContent(/old/);
  });

  test('should put the youngest first when the ages are sorted from the least', async () => {
    const [older, younger, oldest] = ['1984-06-02', '1990-01-01', '1950-12-31'].map(day => bornOn(aUser(), day));
    standInRoster.answers([older, younger, oldest]);
    render(<TestApp at={Paths.users}/>);
    await usersTable.roster();

    await usersTable.sort('age', 'ascending');

    expect(usersTable.names()).toEqual([younger, older, oldest].map(({person}) => `${person.firstName} ${person.lastName}`));
  });

  test('should not be reached before it comes in the reader’s zone', async () => {
    const kai = aUser();
    standInRoster.answers([bornOn(kai, '2020-06-02')]);
    const {time} = readerTime.heldIn('America/Chicago', '2026-06-02T03:00:00Z');

    render(<TestApp at={Paths.users} time={time}/>);

    expect(await usersTable.rowOf(profile.fullName(kai))).toHaveTextContent('5 years old');
  });
});
