import {FC, useMemo} from 'react';
import {scoreSheet} from './model';
import {useChessGame} from './Context';
import {PlayedMove} from './PlayedMove';
import './MovesSoFar.css';

export const MovesSoFar: FC = () => {
  const {played: {moves}} = useChessGame();
  const rows = useMemo(() => scoreSheet.rowsOf(moves), [moves]);
  return <section className="moves-so-far club-outlined focus-ringed" aria-label="Moves so far" tabIndex={0}>
    <table className="moves-written paragraph">
      <thead>
        <tr>
          <th scope="col" className="moves-head card club-ruled-below caption"><span className="off-screen">move</span></th>
          <th scope="col" className="moves-head card club-ruled-below caption">White</th>
          <th scope="col" className="moves-head card club-ruled-below caption">Black</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({moveNumber, white, black}) => <tr key={moveNumber}>
          <th scope="row" className="move-number muted-ink">{moveNumber}</th>
          <td className="move-written"><PlayedMove label={white.words}>{white.notation}</PlayedMove></td>
          <td className="move-written">{black && <PlayedMove label={black.words}>{black.notation}</PlayedMove>}</td>
        </tr>)}
      </tbody>
    </table>
  </section>;
};
