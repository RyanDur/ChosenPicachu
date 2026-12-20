import {FC} from 'react';
import {classes} from '@components';
import {ModalOpener} from '@components/Modal';
import {Choice, LegendLook, PillGlider} from '@components/PillGlider';
import {CarriedLink} from '@navigation/carried-link';
import {BoardDiagram} from './BoardDiagram';
import {chessPlaces} from './chessPlaces';
import {ClockChoice} from './ClockChoice';
import {KeptWhere} from './KeptWhere';
import {ColorAsked, signInDialogId, useHeldFocus, usePlayer} from './lichess';
import {useNewGameClock} from './newGameClock';
import {starts, useComputerGame} from './starting';
import {turnedBoard} from './turnedBoard';
import {useNewGame} from './useNewGame';
import {useTooFastOnline} from './useTooFastOnline';
import './NewGame.css';

const playersOffered: readonly Choice<'1' | '2'>[] = [{words: '1 player', value: '1'}, {words: '2 players', value: '2'}];

const levels = (['1', '2', '3', '4', '5', '6', '7', '8'] as const).map(level => ({words: level, value: level}));

const colors: readonly Choice<ColorAsked>[] = [
  {words: 'white', value: 'white'}, {words: 'either', value: 'either'}, {words: 'black', value: 'black'}
];

const tooFastSaid = 'The clock is too fast for an online game. Open Clock to change it.';

const goLook = 'new-game-go club-pressable smoked-while-disabled borderless rounded-corners paragraph bold reachable';

export const NewGame: FC = () => {
  const {players, level, color, forPlayers, atLevel, playing} = useNewGame();
  const {whenSignedIn, whenSigningIn, whenSignedOut} = usePlayer();
  const {held, watched} = useHeldFocus();
  const {start, asksFor} = useComputerGame();
  const againstTheComputer = players === '1';

  const {clock} = useNewGameClock();
  const {isTooFast} = useTooFastOnline();

  const asks = (): void => {
    if (isTooFast) return;
    asksFor({level: Number(level), color, clock});
  };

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
      <ClockChoice/>
    </LegendLook.Provider>
    <p className="new-game-said paragraph muted-ink">
      <output>
        {againstTheComputer
          ? <>
            {whenSignedIn(() => isTooFast ? tooFastSaid : starts.said(start))}
            {whenSigningIn(() => signInFirst)}
            {whenSignedOut(() => signInFirst)}
          </>
          : <KeptWhere/>}
      </output>
    </p>
    {againstTheComputer
      ? <>
        {whenSignedIn(() => <button type="button" className={classes.of(goLook, 'club-dimmable')}
          aria-disabled={isTooFast || starts.isAsking(start)} onClick={asks} {...watched}>Start a game</button>)}
        {whenSigningIn(() => <ModalOpener className={goLook} inert>Sign in to play</ModalOpener>)}
        {whenSignedOut(() => <ModalOpener className={goLook} modal={signInDialogId} autoFocus={held} {...watched}>
          Sign in to play</ModalOpener>)}
      </>
      : <CarriedLink className={goLook} to={chessPlaces.toGame(chessPlaces.newGame)}
        leaving={chessPlaces.leftBeforeTheFirstMove}>Start a game</CarriedLink>}
  </section>;
};
