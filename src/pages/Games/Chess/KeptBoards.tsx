import {FC, SubmitEvent} from 'react';
import {has, Maybe, maybe, not, Result} from '@ryandur/sand';
import {unions} from '@components/unions';
import {copyings, useCopying} from './copying';
import {NotKept, useKeptGames} from './kept';
import {StorageRefusal} from './storageRefusal';
import {WithoutOnlineGames} from './online';
import {removals, useRemoval} from './removal';
import {AnonymousBoards} from './AnonymousBoards';
import {YourBoards} from './YourBoards';
import {chessPlaces} from './chessPlaces';
import {useBoardAsked} from './useBoardAsked';
import {usePlaceForTheFocus} from './usePlaceForTheFocus';
import {notKeptSaid} from './notKeptSaid';
import {useWhyNotOpened} from './useWhyNotOpened';
import {WhyNotOpened} from './WhyNotOpened';

const blockedSaid = 'This browser does not let this site keep games. ' +
  'You can still play, but a game is gone when you leave it.';

const unreadableSaid = (count: number): string => count === 1
  ? 'One kept game could not be read, so it is not listed.'
  : `${count} kept games could not be read, so they are not listed.`;

const gameToCopy = ({nativeEvent: {submitter}}: SubmitEvent): Maybe<string> =>
  maybe(submitter).mBind(pressed => maybe(pressed.getAttribute('value')));

export const KeptBoards: FC = () => {
  const asked = useBoardAsked();
  const {blocked, canBeRead, copy, remove, unreadable, whenRead} = useKeptGames();
  const {said: whyNotOpened} = useWhyNotOpened();
  const {removal, dispatch} = useRemoval();
  const {copying, dispatch: dispatchCopying} = useCopying();
  const heading = usePlaceForTheFocus();
  const copiesTheGame = (id: string): void => {
    const browserRefused = (): void => dispatchCopying(copyings.refused({id}));
    const answersNotKept: Record<NotKept, () => void> = {
      blocked: () => {
        if (canBeRead()) return browserRefused();
        heading.takesTheFocus();
        dispatchCopying(copyings.cleared());
      },
      full: browserRefused,
      removed: () => {
        heading.takesTheFocus();
        dispatchCopying(copyings.gone());
      }
    };
    copy(id).either(() => dispatchCopying(copyings.copied({id})), reason => answersNotKept[reason]());
  };
  const removesTheGame = (): void => {
    dispatchCopying(copyings.cleared());
    unions.someCaseOf(removal, {
      asking: ({id}): Result<void, StorageRefusal> => remove(id)
    }).map(result => result.either(
      () => {
        heading.takesTheFocus();
        dispatch(removals.removed());
      },
      () => {
        if (canBeRead()) return dispatch(removals.refused());
        heading.takesTheFocus();
        dispatch(removals.cleared());
      }
    ));
  };
  const answers = (event: SubmitEvent<HTMLElement>): void => {
    event.preventDefault();
    gameToCopy(event).either(copiesTheGame, removesTheGame);
  };
  const foundNoGame = copyings.foundNoGame(copying);
  const shownForTheAddress = has(asked) && whyNotOpened.map(said => said === notKeptSaid).orElse(false);
  return whenRead(() => <section className="dashboard-part" aria-labelledby={chessPlaces.boardsHeading}
    onSubmit={answers}>
    <h3 ref={heading.keeps} className="serif-heading" id={chessPlaces.boardsHeading} tabIndex={-1}>Boards</h3>
    {has(asked) && <WhyNotOpened/>}
    <output className={foundNoGame && not(shownForTheAddress) ? 'paragraph bold' : 'off-screen'}>
      {foundNoGame && <span key={copyings.times(copying)}>{notKeptSaid}</span>}
    </output>
    {has(unreadable) && <p className="caption">{unreadableSaid(unreadable.length)}</p>}
    <output className={blocked ? 'caption' : 'off-screen'}>{blocked && blockedSaid}</output>
    {not(blocked) && <>
      <YourBoards/>
      <WithoutOnlineGames><AnonymousBoards/></WithoutOnlineGames>
    </>}
    <output className="off-screen">{removals.said(removal)}</output>
  </section>);
};
