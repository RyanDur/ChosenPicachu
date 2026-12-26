import {FC} from 'react';
import {DemoLink} from '@pages/Demos/DemoLink';
import {tableTutorials} from '../tutorial-pages';

export const RowOpening: FC = () => <>
  <p className="paragraph">The trader watches some periods more closely than others and wants those on top. The table
    calls a period a lookback. So each row gets a grip: a button at the start of the row’s header cell. A button takes
    the keyboard’s focus, and it has a name a screen reader says, “move row 1”.</p>
  <p className="paragraph">The order of the rows goes where the order of the columns went
    in <DemoLink to={tableTutorials.addressOf('column')}>part {tableTutorials.ordinalOf('column')}</DemoLink>: into
    the arrangement the store holds. A move dispatches one action, “a row moved”, and the table asks the store for its
    rows again. The trades still change only the numbers.</p>
  <p className="paragraph">The drag works as it did for a column, turned on its side. When the trader presses the grip
    we keep one set of measurements, and this time the drag also uses how tall each row is. Every move after that is
    arithmetic against those numbers. A row gives up its place once the pointer is a quarter of the way into it, the
    same margin a column had.</p>
  <p className="paragraph">Two things differ from a column. Every row can move, the first and the last included,
    because the top place is the one the trader asked for. And the action carries the order the rows stood in on the
    page, as well as the row and its new place. Today that is the same as the store’s order.
    Part {tableTutorials.ordinalOf('menu')} gives the trader a second way to order the rows, and then the two can
    differ.</p>
</>;
