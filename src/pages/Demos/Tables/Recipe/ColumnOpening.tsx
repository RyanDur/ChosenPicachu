import {FC} from 'react';
import {DemoTopics} from '@pages/Demos';
import {DemoLink} from '@pages/Demos/DemoLink';
import {TabLink} from '@pages/Demos/TabLink';
import {tableParts} from '../part-pages';
import {DeadZoneFigure} from './DeadZoneFigure';

export const ColumnOpening: FC = () => <>
  <p className="paragraph">Two things now change the same table: the trader’s drag, and the trades that keep
    arriving. If the order of the columns lived only in the table’s cells, the next set of numbers could write a column
    back where it was.</p>
  <p className="paragraph">So the order goes where the trades went
    in <DemoLink to={tableParts.addressOf('the-live-table-and-the-store')}>part {tableParts.told('the-live-table-and-the-store').ordinal}</DemoLink>: into the store. The store
    holds the arrangement, which is the list of the columns in the trader’s order, apart from the trades. A drag never
    touches the data. It dispatches one action, “a column moved”, and the table asks the store for its columns
    again.</p>
  <p className="paragraph">The drag is drawn from pointer events, the browser’s events for a mouse, a finger and a pen
    alike. <TabLink to={DemoTopics.dragAndDrop}>The drag sort tab</TabLink> uses the browser’s own drag and drop, which
    carries a picture of the item. Here the column itself follows the pointer, and its neighbors give way as it passes,
    so the script reads the pointer’s place and works out the rest.</p>
  <p className="paragraph">When the trader presses the header we keep one set of measurements: where the table starts
    and how wide each column is. Every move after that is arithmetic against those numbers. A column gives up its place
    once the pointer is a quarter of the way into it, or further in when it is much wider than the column being
    carried.</p>
  <DeadZoneFigure/>
</>;
