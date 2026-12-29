import {FC} from 'react';
import useDragSortableSource from '@components/DragSortableTable/arranging/useDragSortable.ts?sample';
import buildSource from '@pages/Demos/Tables/frame/vanilla/eager.ts?sample';
import {carve, Snippet} from '@pages/Demos/recipe';

const reactHand = 'const [hand] = useState(() => tableStore());';
const plainHand = 'const hand = tableStore();';

export const BuildsCarve: FC = () => <>
  <Snippet label="TS" lines={carve.between(useDragSortableSource, reactHand, reactHand)}/>
  <Snippet label="TS" lines={carve.between(buildSource, plainHand, plainHand)}/>
</>;
