import {DragEvent, FC} from 'react';
import {classNames} from '@components';
import {not} from '@ryandur/sand';
import {eventsSent} from './events-sent';
import {threeItems} from './three-items';
import {useThreeItems} from './ThreeItemsContext';
import '@pages/Demos/LittleWindow.css';
import '../DragExhibit.css';

type Props = {
  readonly accepts: boolean;
  readonly moves?: boolean;
  readonly makesRoom?: boolean;
  readonly readsOnDragOver?: boolean;
};

const hoverIn = ({clientX, currentTarget}: DragEvent<HTMLElement>, drawnAt: number) => {
  const {left, width} = currentTarget.getBoundingClientRect();
  return {pointer: clientX, left, width, drawnAt};
};

export const ThreeItemsWindow: FC<Props> = ({accepts, moves = false, makesRoom = false, readsOnDragOver = false}) => {
  const {items: {order, sent}, dispatch} = useThreeItems();

  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">
      The window · drag one item onto another</figcaption>
    <section className="little-view">
      <ol className="three-items" onDragLeave={event => {
        const {currentTarget, relatedTarget} = event;
        if (not(relatedTarget instanceof Node && currentTarget.contains(relatedTarget))) dispatch(threeItems.left);
      }}>
        {order.map((letter, drawnAt) =>
          <li className={classNames('little-box plan-blue hairline-outline rounded-corners', makesRoom && 'quarter-marked')}
            key={letter} draggable
            onDragStart={event => {
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('text/plain', letter);
              dispatch(threeItems.started(letter));
            }}
            onDragOver={event => {
              if (accepts) {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
              }
              dispatch(threeItems.over(letter, {
                hover: makesRoom ? hoverIn(event, drawnAt) : undefined,
                read: readsOnDragOver ? event.dataTransfer.getData('text/plain') : undefined
              }));
            }}
            onDrop={event => {
              event.preventDefault();
              dispatch(threeItems.dropped(letter, moves ? event.dataTransfer.getData('text/plain') : undefined));
            }}
            onDragEnd={() => dispatch(threeItems.ended)}>{letter}</li>)}
      </ol>
      <p className="events-sent paragraph"><span className="caption uppercase">Events the browser sent</span> <span
        className="monospaced">{eventsSent.toldOf(sent)}</span></p>
    </section>
  </figure>;
};
