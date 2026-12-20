import {FC, SubmitEvent} from 'react';
import {has, Maybe, maybe, not, Result} from '@ryandur/sand';
import {unions} from '@components/unions';
import {copyings, useCopying} from './copying';
import {NotKept, useKeptGames} from './kept';
import {StorageRefusal} from './storageRefusal';
import {removals, useRemoval} from './removal';
import {AnonymousBoards} from './AnonymousBoards';
import {YourBoards} from './YourBoards';
import {chessPlaces} from './chessPlaces';
import {useBoardAsked} from './useBoardAsked';

const blockedSaid = 'This browser does not let this site keep games. ' +
  'You can still play, but a game is gone when you leave it.';

const anothersSaid = 'That game is kept for the player who played it. Sign in as that player to open it.';

const notKeptSaid = 'That game is not kept in this browser.';

const unreadableSaid = (count: number): string => count === 1
  ? 'One kept game could not be read, so it is not listed.'
  : `${count} kept games could not be read, so they are not listed.`;

const gameToCopy = ({nativeEvent: {submitter}}: SubmitEvent): Maybe<string> =>
  maybe(submitter).mBind(pressed => maybe(pressed.getAttribute('value')));

const movesToTheHeading = (boards: HTMLElement): void => {
  maybe(boards.querySelector('h3')).map(boardsHeading => boardsHeading.focus());
};

export const KeptBoards: FC = () => {
  const {asked} = useBoardAsked();
  const {blocked, copy, isAnothers, remove, unreadable, whenRead} = useKeptGames();
  const {removal, dispatch} = useRemoval();
  const {copying, dispatch: dispatchCopying} = useCopying();
  const copiesTheGame = (boards: HTMLElement, id: string): void => {
    const browserRefused = (): void => dispatchCopying(copyings.refused(id));
    const answersNotKept: Record<NotKept, () => void> = {
      blocked: browserRefused,
      full: browserRefused,
      removed: () => {
        movesToTheHeading(boards);
        dispatchCopying(copyings.gone());
      }
    };
    copy(id).either(() => dispatchCopying(copyings.copied(id)), reason => answersNotKept[reason]());
  };
  const removesTheGame = (boards: HTMLElement): void => {
    dispatchCopying(copyings.cleared());
    unions.someCaseOf(removal, 'type', {
      asking: ({id}): Result<void, StorageRefusal> => remove(id)
    }).map(result => result.either(
      () => {
        movesToTheHeading(boards);
        dispatch(removals.removed());
      },
      () => dispatch(removals.refused())
    ));
  };
  const answers = (event: SubmitEvent<HTMLElement>): void => {
    event.preventDefault();
    const boards = event.currentTarget;
    gameToCopy(event).either(id => copiesTheGame(boards, id), () => removesTheGame(boards));
  };
  const foundNoGame = copyings.foundNoGame(copying);
  const whyNotOpened = (): string => {
    if (unreadable.includes(asked)) return 'That game could not be read.';
    return isAnothers(asked) ? anothersSaid : notKeptSaid;
  };
  const shownForTheAddress = has(asked) && whyNotOpened() === notKeptSaid;
  return whenRead(() => <section className="dashboard-part" aria-labelledby={chessPlaces.boardsHeading}
    onSubmit={answers}>
    <h3 className="serif sub-title bold" id={chessPlaces.boardsHeading} tabIndex={-1}>Boards</h3>
    {has(asked) && <p className="paragraph bold">{whyNotOpened()}</p>}
    <output className={foundNoGame && not(shownForTheAddress) ? 'paragraph bold' : 'off-screen'}>
      {foundNoGame && <span key={copyings.times(copying)}>{notKeptSaid}</span>}
    </output>
    {has(unreadable) && <p className="caption">{unreadableSaid(unreadable.length)}</p>}
    {blocked ? <p className="caption">{blockedSaid}</p> : <>
      <YourBoards/>
      <AnonymousBoards/>
    </>}
    <output className="off-screen">{removals.said(removal)}</output>
  </section>);
};
