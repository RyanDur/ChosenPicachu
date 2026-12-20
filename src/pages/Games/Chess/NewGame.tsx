import {FC, useEffect, useEffectEvent, useState} from 'react';
import {useNavigate} from 'react-router';
import {unions} from '@components/unions';
import {ModalOpener} from '@components/Modal';
import {Choice, LegendLook, PillGlider} from '@components/PillGlider';
import {CarriedLink} from '@navigation/carried-link';
import {useCarriedAddress} from '@navigation/search-params';
import {BoardDiagram} from './BoardDiagram';
import {chessPlaces} from './chessPlaces';
import {useKeptGames} from './kept';
import {KeptWhere} from './KeptWhere';
import {ColorAsked, signInDialogId, useHeldFocus, usePlayer, WhyNotStarted} from './lichess';
import {turnedBoard} from './turnedBoard';
import {useNewGame} from './useNewGame';
import './NewGame.css';

type Start = {readonly type: 'ready'} | {readonly type: 'asking'} | {
  readonly type: 'started';
  readonly id: string;
} | {
  readonly type: 'notStarted';
  readonly why: WhyNotStarted;
};

const couldNotStart = 'Lichess could not start the game. Try again in a minute.';

const said: Record<WhyNotStarted, string> = {
  busy: 'Lichess is busy. Try again in a minute.',
  silent: 'Lichess did not answer, so no game opened here. Try again in a minute.',
  refused: couldNotStart,
  signInEnded: couldNotStart
};

const keptOnLichess = 'The game is kept in this browser and on Lichess.';

const playersOffered: readonly Choice<'1' | '2'>[] = [{words: '1 player', value: '1'}, {words: '2 players', value: '2'}];

const levels = (['1', '2', '3', '4', '5', '6', '7', '8'] as const).map(level => ({words: level, value: level}));

const colors: readonly Choice<ColorAsked>[] = [
  {words: 'white', value: 'white'}, {words: 'either', value: 'either'}, {words: 'black', value: 'black'}
];

const goLook = 'new-game-go club-pressable borderless rounded-corners paragraph bold reachable';

export const NewGame: FC = () => {
  const {players, level, color, forPlayers, atLevel, playing} = useNewGame();
  const {whenSignedIn, whenSigningIn, whenSignedOut, signedInAs, startsComputerGame} = usePlayer();
  const {keep} = useKeptGames();
  const {held, watched} = useHeldFocus();
  const carried = useCarriedAddress().without(chessPlaces.leftAtTheBoard);
  const navigate = useNavigate();
  const [start, setStart] = useState<Start>({type: 'ready'});
  const againstTheComputer = players === '1';

  const asks = (): void => {
    if (start.type === 'asking') return;
    setStart({type: 'asking'});
    const asked = {level: Number(level), color};
    startsComputerGame(asked)
      .onSuccess(({id, side, player}) => {
        const isStillSignedIn = signedInAs().map(name => name === player).orElse(false);
        if (isStillSignedIn) {
          keep({type: 'computer', level: asked.level, side, id, lastPlayed: Date.now(), moves: []});
        }
        setStart({type: 'started', id});
      })
      .onFailure(why => setStart({type: 'notStarted', why}));
  };

  const goesToTheBoard = useEffectEvent((id: string) => {
    void navigate(carried.toward(chessPlaces.toGame(id)).address);
  });

  useEffect(() => {
    unions.someCaseOf(start, 'type', {started: ({id}): void => goesToTheBoard(id)});
  }, [start]);

  const signInFirst = <>Lichess’s computer needs you signed in.</>;

  return <section className="new-game card club-outlined club-choices rounded-corners" aria-label="New game">
    <BoardDiagram className={againstTheComputer
      ? turnedBoard.withAtTheBottom(color === 'black' ? 'black' : 'white')
      : undefined}/>
    <LegendLook.Provider value="caption">
      <PillGlider className="new-game-choice new-game-players" label="Players" name="players"
        choices={playersOffered} chosen={players} onChosen={forPlayers}/>
      <fieldset className="new-game-computer" disabled={players === '2'}>
        <legend className="off-screen">The computer</legend>
        <PillGlider className="new-game-choice new-game-level" label="Computer level" name="level"
          choices={levels} chosen={level} onChosen={atLevel}/>
        <PillGlider className="new-game-choice new-game-color" label="You play" name="color"
          choices={colors} chosen={color} onChosen={playing}/>
      </fieldset>
    </LegendLook.Provider>
    <p className="new-game-said paragraph muted-ink">
      <output>
        {againstTheComputer
          ? <>
            {whenSignedIn(() => unions.caseOf(start, 'type', {
              ready: (): string => keptOnLichess,
              asking: (): string => keptOnLichess,
              started: (): string => keptOnLichess,
              notStarted: ({why}): string => said[why]
            }))}
            {whenSigningIn(() => signInFirst)}
            {whenSignedOut(() => signInFirst)}
          </>
          : <KeptWhere/>}
      </output>
    </p>
    {againstTheComputer
      ? <>
        {whenSignedIn(() => <button type="button" className={goLook} onClick={asks} {...watched}>
          Start a game</button>)}
        {whenSigningIn(() => <ModalOpener className={goLook} inert>Sign in to play</ModalOpener>)}
        {whenSignedOut(() => <ModalOpener className={goLook} modal={signInDialogId} autoFocus={held} {...watched}>
          Sign in to play</ModalOpener>)}
      </>
      : <CarriedLink className={goLook} to={chessPlaces.toGame(chessPlaces.newGame)}
        leaving={chessPlaces.leftAtTheBoard}>Start a game</CarriedLink>}
  </section>;
};
