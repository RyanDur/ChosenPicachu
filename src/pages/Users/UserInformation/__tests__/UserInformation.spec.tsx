import {ReactNode} from 'react';
import {render, waitFor} from '@testing-library/react';
import {Paths} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {tabKey} from '@__test_support/tabKey';
import {UserInformation} from '../index';
import {LiveRoster} from '../../LiveRoster';
import {userInformation} from '../__test_support';
import {standInRoster} from '@components/roster/__test_support';
import {Address, NewUser} from '@components/roster';
import {dayWritten} from '@components/dates/__test_support';

const added = (): {form: ReactNode; adds: () => readonly unknown[]} => {
  standInRoster.lists([]);
  return {
    form: <TestApp at={Paths.users}><LiveRoster><UserInformation/></LiveRoster></TestApp>,
    adds: standInRoster.hearsAdds()
  };
};

const asSent = (user: NewUser): unknown => JSON.parse(JSON.stringify(user));

describe('a user form', () => {
  const filledIn: Pick<NewUser, 'person' | 'homeAddress'> & {work: Address; details: string} = {
    person: {
      firstName: 'Teruko',
      lastName: 'Okada',
      email: 'teruko@example.com',
      dateOfBirth: dayWritten('1984-06-02')
    },
    homeAddress: {
      streetAddress: '12 Elm St',
      streetAddressTwo: 'Apt. 3',
      city: 'Springfield',
      state: 'IL',
      zip: '62704'
    },
    work: {
      streetAddress: '9 Oak Ave',
      streetAddressTwo: 'Suite 2',
      city: 'Chatham',
      state: 'IL',
      zip: '62629'
    },
    details: 'short notes'
  };

  describe('filled out', () => {
    it('resetting empties a filled-out form', async () => {
      render(added().form);
      await userInformation.fillOut(filledIn);
      await userInformation.typeDetails(filledIn.details);

      await userInformation.reset();

      expect(userInformation.field('First Name')).toHaveValue('');
    });

    it('an empty form adds nobody', async () => {
      const {form, adds} = added();
      render(form);
      await waitFor(() => expect(userInformation.addButton()).not.toHaveAttribute('aria-disabled', 'true'));

      await userInformation.add();
      await userInformation.fillOut(filledIn);
      await userInformation.typeDetails(filledIn.details);
      const avatar = userInformation.avatarShown();
      await userInformation.add();

      await waitFor(() => expect(adds()).toEqual([asSent({...filledIn, friends: [], avatar})]));
    });

    describe('when adding a user', () => {
      it('should submit all the data', async () => {
        const {form, adds} = added();

        render(form);

        await userInformation.fillOut(filledIn);
        await userInformation.typeDetails(filledIn.details);
        const avatar = userInformation.avatarShown();
        await userInformation.add();

        await waitFor(() => expect(adds()).toEqual([asSent({...filledIn, friends: [], avatar})]));
      });

      it('the form empties once a user is added', async () => {
        const {form, adds} = added();
        render(form);
        await userInformation.fillOut(filledIn);

        await userInformation.add();

        await waitFor(() => expect(userInformation.field('First Name')).toHaveValue(''));
        expect(adds()).toHaveLength(1);
      });

      it('a second press while an add is in flight adds the user once', async () => {
        const {form} = added();
        const adds = standInRoster.holdsAdds();
        render(form);
        await userInformation.fillOut(filledIn);
        await userInformation.add();
        await waitFor(() => expect(adds.heard()).toBe(1));

        await userInformation.add();
        adds.answer();

        await waitFor(() => expect(userInformation.field('First Name')).toHaveValue(''));
        expect(adds.heard()).toBe(1);
      });

      it('Add says it is unavailable while an add is in flight', async () => {
        const {form} = added();
        const adds = standInRoster.holdsAdds();
        render(form);
        await userInformation.fillOut(filledIn);

        await userInformation.add();

        await waitFor(() => expect(userInformation.addButton()).toHaveAttribute('aria-disabled', 'true'));
        adds.answer();
        await waitFor(() => expect(userInformation.addButton()).not.toHaveAttribute('aria-disabled', 'true'));
      });

      it('focus stays on Add after a confirmed add', async () => {
        const {form} = added();
        const adds = standInRoster.holdsAdds();
        render(form);
        await userInformation.fillOut(filledIn);

        await userInformation.add();
        await waitFor(() => expect(adds.heard()).toBe(1));
        expect(userInformation.addButton()).toBeEnabled();
        adds.answer();

        await waitFor(() => expect(userInformation.field('First Name')).toHaveValue(''));
        expect(userInformation.addButton()).toHaveFocus();
      });

      it('the fresh form after adding wears a new avatar', async () => {
        render(added().form);
        await userInformation.fillOut(filledIn);
        const submitted = userInformation.avatarShown();

        await userInformation.add();

        await waitFor(() => expect(userInformation.avatarShown()).not.toEqual(submitted));
      });
    });

    describe('work address', () => {
      test('the work address group is named Work Address alone, with Same as Home inside it', () => {
        const {form} = added();
        render(form);

        expect(userInformation.sameAsHomeInWorkAddress()).toBeInTheDocument();
      });

      test('a new user needs a home address, and the work address is left to them', () => {
        const {form} = added();
        render(form);

        expect(userInformation.addressField('home', 'Street')).toBeRequired();
        expect(userInformation.addressField('work', 'Street')).not.toBeRequired();
      });

      test('should allow the user to auto copy the home address', async () => {
        const {form, adds} = added();
        render(form);

        await userInformation.fillOut(filledIn);
        await userInformation.typeDetails(filledIn.details);
        await userInformation.tickSameAsHome();
        const avatar = userInformation.avatarShown();
        await userInformation.add();

        await waitFor(() => expect(adds()).toEqual([asSent({
          ...filledIn,
          friends: [],
          avatar,
          work: 'home'
        })]));
      });

      test('the keyboard reaches Same as Home', async () => {
        render(added().form);

        await tabKey.to(userInformation.sameAsHome());

        expect(userInformation.sameAsHome()).toHaveFocus();
      });

      test('ticking Same as Home shows the home address in the work fields, disabled', async () => {
        const {form} = added();
        render(form);
        await userInformation.fillOut(filledIn);

        await userInformation.tickSameAsHome();

        expect(userInformation.addressField('work', 'Street')).toHaveValue(filledIn.homeAddress.streetAddress);
        expect(userInformation.addressField('work', 'City')).toHaveValue(filledIn.homeAddress.city);
        expect(userInformation.addressField('work', 'Postal / Zip code')).toHaveValue(filledIn.homeAddress.zip);
        expect(userInformation.addressField('work', 'Street')).toBeDisabled();
      });

      test('unticking Same as Home gives back the work address that was typed', async () => {
        const {form} = added();
        render(form);
        await userInformation.fillOut(filledIn);
        await userInformation.tickSameAsHome();

        await userInformation.tickSameAsHome();

        expect(userInformation.addressField('work', 'Street')).toHaveValue(filledIn.work.streetAddress);
        expect(userInformation.addressField('work', 'City')).toHaveValue(filledIn.work.city);
        expect(userInformation.addressField('work', 'Postal / Zip code')).toHaveValue(filledIn.work.zip);
        expect(userInformation.addressField('work', 'Street')).toBeEnabled();
      });

      test('the fresh form after adding has the box unticked and the work address open', async () => {
        render(added().form);
        await userInformation.fillOut(filledIn);
        await userInformation.tickSameAsHome();

        await userInformation.add();

        await waitFor(() => expect(userInformation.sameAsHome()).not.toBeChecked());
        expect(userInformation.addressField('work', 'Street')).toBeEnabled();
        expect(userInformation.addressField('work', 'Street')).toHaveValue('');
      });
    });
  });

  describe('validity', () => {
    it('a user cannot be added without a name, a birthday and a home address', () => {
      render(added().form);

      expect(userInformation.field('First Name')).not.toBeValid();
      expect(userInformation.field('Last Name')).not.toBeValid();
      expect(userInformation.field('Date Of Birth')).not.toBeValid();
      expect(userInformation.addressField('home', 'Street')).not.toBeValid();
      expect(userInformation.addressField('home', 'City')).not.toBeValid();
      expect(userInformation.addressField('home', 'State')).not.toBeValid();
      expect(userInformation.addressField('home', 'Postal / Zip code')).not.toBeValid();
    });

    test('clearing the date of birth leaves it empty and wanting', async () => {
      render(added().form);
      await userInformation.typeInto('Date Of Birth', '1984-06-02');

      await userInformation.clear('Date Of Birth');

      expect(userInformation.field('Date Of Birth')).toHaveValue('');
      expect(userInformation.field('Date Of Birth')).not.toBeValid();
    });

    describe('for a zip code', () => {
      const homeZip = (): HTMLElement => userInformation.addressField('home', 'Postal / Zip code');

      test('a letter in the zip leaves it invalid', async () => {
        render(added().form);

        await userInformation.typeIntoAddress('home', 'Postal / Zip code', 'a');

        expect(homeZip()).toHaveDisplayValue('a');
        expect(homeZip()).not.toBeValid();
      });

      test('one digit is not yet a zip', async () => {
        render(added().form);

        await userInformation.typeIntoAddress('home', 'Postal / Zip code', '1');

        expect(homeZip()).toHaveDisplayValue('1');
        expect(homeZip()).not.toBeValid();
      });

      test('five digits are a zip', async () => {
        render(added().form);

        await userInformation.typeIntoAddress('home', 'Postal / Zip code', '60012');

        expect(homeZip()).toHaveDisplayValue('60012');
        expect(homeZip()).toBeValid();
      });

      test('five digits, a dash and four more are a zip', async () => {
        render(added().form);

        await userInformation.typeIntoAddress('home', 'Postal / Zip code', '12345-1234');

        expect(homeZip()).toHaveDisplayValue('12345-1234');
        expect(homeZip()).toBeValid();
      });

    });
  });
});

describe('the first face', () => {
  test('a new form opens on the same face every time, so the page drawn at build time shows the face the form holds', () => {
    const {unmount} = render(added().form);
    const opened = userInformation.avatarShown();
    unmount();

    render(added().form);

    expect(userInformation.avatarShown()).toEqual(opened);
  });
});

describe('the avatar control plays fair with the keyboard', () => {
  test('enter draws a new avatar, like a click does', async () => {
    render(added().form);
    const before = userInformation.avatarShown();

    await userInformation.drawAvatarByKey('{enter}');

    expect(userInformation.avatarShown()).not.toEqual(before);
  });

  test('space draws a new avatar, like a click does', async () => {
    render(added().form);
    const before = userInformation.avatarShown();

    await userInformation.drawAvatarByKey(' ');

    expect(userInformation.avatarShown()).not.toEqual(before);
  });

  test('every new avatar is announced', async () => {
    render(added().form);
    expect(userInformation.avatarReport()).toBeEmptyDOMElement();

    await userInformation.drawAvatar();
    expect(userInformation.avatarReport()).toHaveTextContent('1 new avatar drawn.');

    await userInformation.drawAvatar();
    expect(userInformation.avatarReport()).toHaveTextContent('2 new avatars drawn.');
  });
});

describe('the keyboard walks the whole form', () => {
  test('tab visits each control once and always gets out the other side', async () => {
    render(added().form);
    const {visited, escaped} = await userInformation.tabbedFromFirstName();

    expect(new Set(visited).size, 'tab revisited a control, a trap').toBe(visited.length);
    expect(escaped, 'tab never escaped the form').toBe(true);
    expect(visited.length).toBeGreaterThanOrEqual(10);
  });
});
