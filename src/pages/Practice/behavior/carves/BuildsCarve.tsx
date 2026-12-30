import {FC} from 'react';
import arrangedTableSource from '@components/DragSortableTable/sortableTable/useArrangedTable.ts?sample';
import buildSource from '@pages/Demos/Tables/frame/vanilla/dragSortable.ts?sample';
import {carve, Snippet} from '@components/samples';

const reactHand = 'const [hand] = useState(() => tableStore());';
const plainHand = 'const hand = tableStore();';

export const BuildsCarve: FC = () => <>
  <Snippet label="TS" lines={carve.between(arrangedTableSource, reactHand, reactHand)}/>
  <Snippet label="TS" lines={carve.between(buildSource, plainHand, plainHand)}/>
</>;
