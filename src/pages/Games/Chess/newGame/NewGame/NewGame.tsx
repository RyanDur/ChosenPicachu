import {FC, ReactElement, useId} from 'react';
import {Choice, PillGlider} from '@components/PillGlider';
import {ColorChoice} from '@components/lichess';
import {Side} from '@components/chess/pieces';
import {CarriedLink} from '@navigation/carriedLink';
import {BoardDiagram} from '../../BoardDiagram';
import {useChallenge} from '../../friendChallenge';
import {chessPlaces, useNewGame} from '../../chessAddress';
import {ChallengeButton} from './ChallengeButton';
import {ClockChoice} from './ClockChoice';
import {FriendField} from './FriendField';
import {useListedFriends} from '../../friends/knownFriends';
import {NewGameNote} from './NewGameNote';
import {useNewGameClock} from '../newGameClock';
import {matchOpponent, OpponentChoice, useOpponentChoice, useNewGameFriend} from '../newGameFriend';
import {BottomSide} from '../../gameKind';
import {ComputerGameButton} from './ComputerGameButton';
import {useSpeedWarning} from './useSpeedWarning';
import './NewGame.css';

const playersOffered: readonly Choice<'1' | '2'>[] = [{words: '1', value: '1'}, {words: '2', value: '2'}];

const levels = (['1', '2', '3', '4', '5', '6', '7', '8'] as const).map(level => ({words: level, value: level}));

const colors: readonly Choice<ColorChoice>[] = [
  {words: 'white', value: 'white'}, {words: 'either', value: 'either'}, {words: 'black', value: 'black'}
];

const sideShown: Readonly<Record<ColorChoice, Side>> = {white: 'white', either: 'white', black: 'black'};

export const NewGame: FC = () => {
  const {players, level, color, forPlayers, atLevel, playing} = useNewGame();
  const against = useOpponentChoice();
  const {friend} = useNewGameFriend();
  const {sends, choosesAnotherGame} = useChallenge();
  const {clock} = useNewGameClock();
  const {friendNamed} = useListedFriends();
  const {isTooFast} = useSpeedWarning();
  const friendForm = useId();

  const challengesThem = (): void => {
    if (isTooFast) return;
    sends({...friendNamed(friend.trim()), color, clock});
  };

  const choosing = <Chosen,>(chooses: (chosen: Chosen) => void) => (chosen: Chosen): void => {
    chooses(chosen);
    choosesAnotherGame();
  };

  const bottomSides: Readonly<Record<OpponentChoice, BottomSide>> = {
    computer: sideShown[color],
    friend: sideShown[color],
    someoneHere: 'neither'
  };

  return <section className="new-game card club-outlined club-choices rounded-corners" aria-label="New game">
    <BoardDiagram bottomSide={bottomSides[against]}/>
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
    <NewGameNote/>
    {matchOpponent(against, {
      computer: (): ReactElement => <ComputerGameButton/>,
      friend: (): ReactElement => <ChallengeButton form={friendForm}/>,
      someoneHere: (): ReactElement => <CarriedLink className="new-game-go club-pressable smoked-while-disabled"
        to={chessPlaces.toGame(chessPlaces.newGame)}
        leaving={chessPlaces.namesDroppedBeforeMoves}>Start a game</CarriedLink>
    }).orNull()}
  </section>;
};
