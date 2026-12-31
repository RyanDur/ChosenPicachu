import {aUser} from '@components/roster/__test_support';
import {draftActions} from '../draftActions';
import {drafts} from '../drafts';

const typing = drafts.of(aUser());

describe('a draft and the adds it sends', () => {
  test('a draft that sent no add stays when an add is confirmed', () => {
    expect(drafts.sentAddConfirmed(typing, 1)).toBe(false);
  });

  test('a draft that sent an add stays while that add is in flight', () => {
    const sent = drafts.reduce(typing, draftActions.addSent({confirmedAdds: 3}));

    expect(drafts.sentAddConfirmed(sent, 3)).toBe(false);
  });

  test('a draft that sent an add clears once the count of confirmed adds moves on', () => {
    const sent = drafts.reduce(typing, draftActions.addSent({confirmedAdds: 3}));

    expect(drafts.sentAddConfirmed(sent, 4)).toBe(true);
  });

  test('a reset draft has sent nothing', () => {
    const sent = drafts.reduce(typing, draftActions.addSent({confirmedAdds: 3}));

    const fresh = drafts.reduce(sent, draftActions.restarted({user: aUser()}));

    expect(drafts.sentAddConfirmed(fresh, 4)).toBe(false);
  });
});

describe('who a draft starts from', () => {
  const someone = aUser();
  const noAvatar = (): string => {
    throw new Error('an avatar was drawn for a user who has one');
  };

  test('someone being edited starts as they are, with no avatar drawn', () => {
    expect(drafts.startingFrom({type: 'editing', user: someone}, noAvatar)).toEqual(someone);
  });

  test('a copy starts from the one it copies, with no avatar drawn', () => {
    expect(drafts.startingFrom({type: 'adding', copying: someone}, noAvatar)).toEqual(someone);
  });

  test('someone new starts with nothing written and the avatar drawn for them', () => {
    expect(drafts.startingFrom({type: 'adding'}, () => 'a-face.svg')).toEqual({
      person: {firstName: '', lastName: '', email: ''},
      homeAddress: {streetAddress: '', city: '', state: '', zip: ''},
      friends: [],
      avatar: 'a-face.svg'
    });
  });
});
