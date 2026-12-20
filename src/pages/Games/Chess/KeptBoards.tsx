import {FC, SyntheticEvent} from 'react';
import {has, maybe, Result} from '@ryandur/sand';
import {unions} from '@components/unions';
import {useKeptGames} from './kept';
import {StorageRefusal} from './storageRefusal';
import {removals, useRemoval} from './removal';
import {AnonymousBoards} from './AnonymousBoards';
import {YourBoards} from './YourBoards';
import {chessPlaces} from './chessPlaces';
import {useBoardAsked} from './useBoardAsked';

const blockedSaid = 'This browser does not let this site keep games. ' +
  'You can still play, but a game is gone when you leave it.';

const anothersSaid = 'That game is kept for the player who played it. Sign in as that player to open it.';

const unreadableSaid = (count: number): string => count === 1
  ? 'One kept game could not be read, so it is not listed.'
  : `${count} kept games could not be read, so they are not listed.`;

export const KeptBoards: FC = () => {
  const {asked} = useBoardAsked();
  const {isAnothers, remove, whenRead} = useKeptGames();
  const {removal, dispatch} = useRemoval();
  const removesTheGame = (event: SyntheticEvent<HTMLElement>): void => {
    event.preventDefault();
    const boards = event.currentTarget;
    unions.someCaseOf(removal, 'type', {
      asking: ({id}): Result<void, StorageRefusal> => remove(id)
    }).map(result => result.either(
      () => {
        maybe(boards.querySelector('h3')).map(boardsHeading => boardsHeading.focus());
        dispatch(removals.removed());
      },
      () => dispatch(removals.refused())
    ));
  };
  const whyNotOpened = (unreadable: readonly string[]): string => {
    if (unreadable.includes(asked)) return 'That game could not be read.';
    return isAnothers(asked) ? anothersSaid : 'That game is not kept in this browser.';
  };
  return whenRead(({unreadable, blocked}) => <section className="dashboard-part" aria-labelledby={chessPlaces.boardsHeading}
    onSubmit={removesTheGame}>
    <h3 className="serif sub-title bold" id={chessPlaces.boardsHeading} tabIndex={-1}>Boards</h3>
    {has(asked) && <p className="paragraph bold">{whyNotOpened(unreadable)}</p>}
    {has(unreadable) && <p className="caption">{unreadableSaid(unreadable.length)}</p>}
    {blocked ? <p className="caption">{blockedSaid}</p> : <>
      <YourBoards/>
      <AnonymousBoards/>
    </>}
    <output className="off-screen">{removals.said(removal)}</output>
  </section>);
};
