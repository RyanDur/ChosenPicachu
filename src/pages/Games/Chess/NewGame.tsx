import {FC, useId} from 'react';
import {maybe} from '@ryandur/sand';
import {Choice, LegendLook, PillGlider} from '@components/PillGlider';
import {CarriedLink} from '@navigation/carried-link';
import {BoardDiagram} from './BoardDiagram';
import {challenges, useChallenge} from './challenging';
import {chessPlaces} from './chessPlaces';
import {ChallengeButton} from './ChallengeButton';
import {ClockChoice} from './ClockChoice';
import {FriendField} from './FriendField';
import {useListedFriends} from './friends';
import {KeptWhere} from './KeptWhere';
import {ColorAsked, lichessIds} from './lichess';
import {useNewGameClock} from './newGameClock';
import {newGameGoLook} from './newGameGoLook';
import {useNewGameFriend} from './newGameFriend';
import {SaidOnceSignedIn} from './SaidOnceSignedIn';
import {StartAComputerGame} from './StartAComputerGame';
import {starts, useStart} from './starting';
import {turnedBoard} from './turnedBoard';
import {useNewGame} from './useNewGame';
import {useTooFastOnline} from './useTooFastOnline';
import './NewGame.css';

const playersOffered: readonly Choice<'1' | '2'>[] = [{words: '1 player', value: '1'}, {words: '2 players', value: '2'}];

const places: readonly Choice<'local' | 'online'>[] = [
  {words: 'local', value: 'local'}, {words: 'online', value: 'online'}
];

const levels = (['1', '2', '3', '4', '5', '6', '7', '8'] as const).map(level => ({words: level, value: level}));

const colors: readonly Choice<ColorAsked>[] = [
  {words: 'white', value: 'white'}, {words: 'either', value: 'either'}, {words: 'black', value: 'black'}
];

const tooFastSaid = 'The clock is too fast for an online game. Open Clock to change it.';

export const NewGame: FC = () => {
  const {
    against, players, where, level, color, forPlayers, playedAt, atLevel, playing
  } = useNewGame();
  const {friend} = useNewGameFriend();
  const {start} = useStart();
  const {challenge, sends, choosesAnotherGame, whenAccepted} = useChallenge();
  const {clock} = useNewGameClock();
  const {names, isListed} = useListedFriends();
  const {isTooFast} = useTooFastOnline();
  const friendForm = useId();

  const challengesThem = (): void => {
    if (isTooFast) return;
    const named = friend.trim();
    const listedAs = maybe(names.find(name => lichessIds.of(name) === lichessIds.of(named))).orElse(named);
    sends({friend: listedAs, isListed: isListed(named), color, clock});
  };

  const choosing = <Chosen,>(chooses: (chosen: Chosen) => void) => (chosen: Chosen): void => {
    chooses(chosen);
    choosesAnotherGame();
  };

  return <section className="new-game card club-outlined club-choices rounded-corners" aria-label="New game">
    <BoardDiagram className={against === 'someoneHere'
      ? undefined
      : turnedBoard.withAtTheBottom(color === 'black' ? 'black' : 'white')}/>
    <LegendLook.Provider value="caption">
      <PillGlider className="new-game-choice new-game-players" label="Players" name="players"
        choices={playersOffered} chosen={players} onChosen={choosing(forPlayers)}/>
      <PillGlider className="new-game-choice new-game-where" label="Where" name="where"
        choices={places} chosen={where} onChosen={choosing(playedAt)} disabled={against === 'computer'}/>
      <PillGlider className="new-game-choice new-game-level" label="Computer level" name="level"
        choices={levels} chosen={level} onChosen={atLevel} disabled={against !== 'computer'}/>
      <PillGlider className="new-game-choice new-game-color" label="You play" name="color"
        choices={colors} chosen={color} onChosen={playing} disabled={against === 'someoneHere'}/>
      <ClockChoice/>
    </LegendLook.Provider>
    <FriendField form={friendForm} onEntered={challengesThem}/>
    <p className="new-game-said paragraph muted-ink">
      <output>
        {against === 'computer' && <SaidOnceSignedIn signInFirst="Lichess’s computer needs you signed in.">
          {isTooFast ? tooFastSaid : starts.said(start)}
        </SaidOnceSignedIn>}
        {against === 'friend' && <SaidOnceSignedIn signInFirst="Playing online needs you signed in.">
          {isTooFast ? tooFastSaid : challenges.said(challenge)}
        </SaidOnceSignedIn>}
        {against === 'friend' && whenAccepted(id => <> <CarriedLink className="club-linked reachable"
          to={chessPlaces.toGame(id)} leaving={chessPlaces.leftAtTheBoard}>Go to the game.</CarriedLink></>)}
        {against === 'someoneHere' && <KeptWhere/>}
      </output>
    </p>
    {against === 'computer' && <StartAComputerGame/>}
    {against === 'friend' && <ChallengeButton form={friendForm}/>}
    {against === 'someoneHere' && <CarriedLink className={newGameGoLook} to={chessPlaces.toGame(chessPlaces.newGame)}
      leaving={chessPlaces.leftBeforeTheFirstMove}>Start a game</CarriedLink>}
  </section>;
};
