import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import numberCellsSource from '../../pressedNumber/numberCells.ts?sample';
import pressedNumberSource from '../../pressedNumber/pressedNumber.ts?sample';

export const PressedNumberPieces: FC = () => <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(pressedNumberSource, 'const steps'), lines.blank,
      ...carve.unit(pressedNumberSource, 'const keyed ='), lines.blank,
      ...carve.unit(numberCellsSource, 'const keyed =')
    ]}/></code></pre>
    <PieceNote when="Runs at each key pressed on a number.">An arrow key presses the number beside the pressed one and
      moves the focus to it. At the edge of the table it stays where it is. With Alt, Control or Command held, the key
      is left to the browser, which has shortcuts of its own.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(pressedNumberSource, 'const saidOf =', '.map(row =>')}/>
    </code></pre>
    <PieceNote when="Runs whenever the pressed number or the numbers in the table change.">The line is the row’s header,
      the column’s header and the number. A screen reader works from the same three, but their order, and whether it
      repeats a header, depends on which one you use. While the number is still a dash there is nothing to say, and
      the line goes on asking for a press.</PieceNote>
  </li>
</>;
