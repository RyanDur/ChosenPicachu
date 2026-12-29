import {FC, useId} from 'react';
import {Choice, PillGlider} from '@components/PillGlider';
import {ColorAsked} from '@components/lichess';
import {CarriedLink} from '@navigation/carriedLink';
import {BoardDiagram} from '../../BoardDiagram';
import {useChallenge} from '../../challenging';
import {chessPlaces} from '../../chessPlaces';
import {ChallengeButton} from './ChallengeButton';
import {ClockChoice} from './ClockChoice';
import {FriendField} from './FriendField';
import {useListedFriends} from '../../friends/knownFriends';
import {StorageNote} from './StorageNote';
import {useNewGameClock} from '../newGameClock';
import {useAgainst, useNewGameFriend} from '../newGameFriend';
import {SignInGate} from './SignInGate';
import {ComputerGameButton} from './ComputerGameButton';
import {starts, useStart} from '../../starting';
import {turnedBoard} from '../../turnedBoard';
import {useNewGame} from '../../useNewGame';
import {useTooFastOnline} from './useTooFastOnline';
import './NewGame.css';

const playersOffered: readonly Choice<'1' | '2'>[] = [{words: '1', value: '1'}, {words: '2', value: '2'}];

const levels = (['1', '2', '3', '4', '5', '6', '7', '8'] as const).map(level => ({words: level, value: level}));

const colors: readonly Choice<ColorAsked>[] = [
  {words: 'white', value: 'white'}, {words: 'either', value: 'either'}, {words: 'black', value: 'black'}
];

const tooFastSaid = 'The clock is too fast for an online game. Open Clock to change it.';

export const NewGame: FC = () => {
  const {players, level, color, forPlayers, atLevel, playing} = useNewGame();
  const against = useAgainst();
  const {friend} = useNewGameFriend();
  const {start} = useStart();
  const {said, sends, choosesAnotherGame, whenAccepted} = useChallenge();
  const {clock} = useNewGameClock();
  const {listedAs} = useListedFriends();
  const {isTooFast} = useTooFastOnline();
  const friendForm = useId();

  const challengesThem = (): void => {
    if (isTooFast) return;
    const named = friend.trim();
    const listed = listedAs(named);
    sends({friend: listed.orElse(named), isListed: listed.map(() => true).orElse(false), color, clock});
  };

  const choosing = <Chosen,>(chooses: (chosen: Chosen) => void) => (chosen: Chosen): void => {
    chooses(chosen);
    choosesAnotherGame();
  };

  return <section className="new-game card club-outlined club-choices rounded-corners" aria-label="New game">
    <BoardDiagram className={against === 'someoneHere'
      ? undefined
      : turnedBoard.withAtTheBottom(color === 'black' ? 'black' : 'white')}/>
    <fieldset className="new-game-choice new-game-players">
      <legend className="new-game-caption caption">Players</legend>
      <PillGlider name="players"
        choices={playersOffered} chosen={players} onChosen={choosing(forPlayers)}/>
    </fieldset>
    <fieldset className="new-game-choice new-game-level" disabled={against !== 'computer'}>
      <legend className="new-game-caption caption">Computer level</legend>
      <PillGlider name="level"
        choices={levels} chosen={level} onChosen={atLevel}/>
    </fieldset>
    <fieldset className="new-game-choice new-game-color" disabled={against === 'someoneHere'}>
      <legend className="new-game-caption caption">You play</legend>
      <PillGlider name="color"
        choices={colors} chosen={color} onChosen={playing}/>
    </fieldset>
    <ClockChoice/>
    <FriendField form={friendForm} onEntered={challengesThem}/>
    <p className="new-game-said paragraph muted-ink">
      <output>
        {against === 'computer' && <SignInGate signInFirst="Lichess’s computer needs you signed in.">
          {isTooFast ? tooFastSaid : starts.said(start)}
        </SignInGate>}
        {against === 'friend' && <SignInGate signInFirst="Playing online needs you signed in.">
          {isTooFast ? tooFastSaid : said}
        </SignInGate>}
        {against === 'friend' && whenAccepted(id => <> <CarriedLink className="club-linked reachable"
          to={chessPlaces.toGame(id)} leaving={chessPlaces.leftAtTheBoard}>Go to the game.</CarriedLink></>)}
        {against === 'someoneHere' && <StorageNote/>}
      </output>
    </p>
    {against === 'computer' && <ComputerGameButton/>}
    {against === 'friend' && <ChallengeButton form={friendForm}/>}
    {against === 'someoneHere' && <CarriedLink className="new-game-go club-pressable smoked-while-disabled" to={chessPlaces.toGame(chessPlaces.newGame)}
      leaving={chessPlaces.leftBeforeTheFirstMove}>Start a game</CarriedLink>}
  </section>;
};
