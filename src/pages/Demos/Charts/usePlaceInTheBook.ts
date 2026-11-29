import {Behind, Beside, Onward} from '@pages/Demos/PartFoot';
import {bookEnds} from '@pages/Demos/book-ends';
import {demoTab, DemoTopics} from '@pages/Demos';
import {useCarriedAddress} from '@pages/Demos/useCarriedAddress';
import {ChartPart, chartsBook} from './charts-book';

type PlaceInTheBook = {place: string; previous: Behind; next: Onward};

const behindTheFirstPart: Behind = bookEnds.behind(DemoTopics.charts);
const onwardFromTheLastPart: Onward = bookEnds.onward(DemoTopics.charts);

export const usePlaceInTheBook = (): (part: ChartPart) => PlaceInTheBook => {
  const carried = useCarriedAddress();
  const besidePart = (beside: ChartPart): Beside =>
    ({kind: 'part', title: chartsBook.numbered(beside), address: carried(chartsBook.address(beside))});
  return part => ({
    place: `${demoTab.names[DemoTopics.charts]} · part ${chartsBook.ordinalOf(part)} of ${chartsBook.all.length}`,
    previous: chartsBook.previous(part).map((beside): Behind => besidePart(beside)).orElse(behindTheFirstPart),
    next: chartsBook.next(part).map((beside): Onward => besidePart(beside)).orElse(onwardFromTheLastPart)
  });
};
