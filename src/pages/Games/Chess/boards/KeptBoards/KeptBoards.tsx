import {FC, SubmitEvent} from 'react';
import {has, Maybe, maybe, not, Result} from '@ryandur/sand';
import {unions} from '@components/unions';
import {StorageRefusal} from '@transport';
import {gameCopies, useGameCopy} from '../gameCopy';
import {KeepFailure, useKeptGames} from '../../keptGames';
import {NoOnlineGamesProvider} from '../../onlineGames';
import {removals, useRemoval} from '../removal';
import {AnonymousBoards} from './AnonymousBoards';
import {OwnBoards} from './OwnBoards';
import {chessPlaces, useBoardId} from '../../chessAddress';
import {useFocusPlace} from '../../keyboardFocus';
import {unkeptGameText} from './unkeptGameText';
import {useUnopenedGame} from './useUnopenedGame';
import {UnopenedGameNote} from './UnopenedGameNote';
import '../../DashboardPart.css';
import '../../BoardCards.css';
import './KeptBoards.css';

const blockedSaid = 'This browser does not let this site keep games. ' +
  'You can still play, but a game is gone when you leave it.';

const unreadableSaid = (count: number): string => count === 1
  ? 'One kept game could not be read, so it is not listed.'
  : `${count} kept games could not be read, so they are not listed.`;

const gameToCopy = ({nativeEvent: {submitter}}: SubmitEvent): Maybe<string> =>
  maybe(submitter).mBind(pressed => maybe(pressed.getAttribute('value')));

export const KeptBoards: FC = () => {
  const asked = useBoardId();
  const {blocked, canBeRead, copy, remove, unreadable, whenRead} = useKeptGames();
  const {saysNotKept} = useUnopenedGame();
  const {removal, dispatch} = useRemoval();
  const {gameCopy, dispatch: dispatchGameCopy} = useGameCopy();
  const heading = useFocusPlace();
  const copiesTheGame = (id: string): void => {
    const browserRefused = (): void => dispatchGameCopy(gameCopies.refused({id}));
    const answersNotKept: Record<KeepFailure, () => void> = {
      blocked: () => {
        if (canBeRead()) return browserRefused();
        heading.takesTheFocus();
      },
      full: browserRefused,
      removed: () => {
        heading.takesTheFocus();
        dispatchGameCopy(gameCopies.gone());
      }
    };
    copy(id).either(() => dispatchGameCopy(gameCopies.copied({id})), reason => answersNotKept[reason]());
  };
  const removesTheGame = (): void => {
    dispatchGameCopy(gameCopies.removalConfirmed());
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
      }
    ));
  };
  const answers = (event: SubmitEvent<HTMLElement>): void => {
    event.preventDefault();
    gameToCopy(event).either(copiesTheGame, removesTheGame);
  };
  const foundNothing = gameCopies.foundNothing(gameCopy);
  const shownForTheAddress = has(asked) && saysNotKept();
  return whenRead(() => <section className="dashboard-part" aria-labelledby={chessPlaces.boardsHeading}
    onSubmit={answers}>
    <h3 ref={heading.keeps} className="serif-heading" id={chessPlaces.boardsHeading} tabIndex={-1}>Boards</h3>
    {has(asked) && <UnopenedGameNote/>}
    <output className={foundNothing && not(shownForTheAddress) ? 'paragraph bold' : 'off-screen'}>
      {foundNothing && <span key={gameCopies.times(gameCopy)}>{unkeptGameText}</span>}
    </output>
    {has(unreadable) && <p className="caption">{unreadableSaid(unreadable.length)}</p>}
    <output className={blocked ? 'caption' : 'off-screen'}>{blocked && blockedSaid}</output>
    {not(blocked) && <>
      <OwnBoards/>
      <NoOnlineGamesProvider><AnonymousBoards/></NoOnlineGamesProvider>
    </>}
    <output className="off-screen">{removals.said(removal)}</output>
  </section>);
};
