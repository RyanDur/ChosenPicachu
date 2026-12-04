import {DragEvent, FC} from 'react';
import {classNames} from '@components';
import {not} from '@ryandur/sand';
import {EventsSent, eventsSent} from './events-sent';
import {threeItems} from './three-items';
import {useThreeItems} from './ThreeItemsContext';
import {MovesBy, useThreeItemsHandling} from './ThreeItemsRules';
import '@pages/Demos/LittleWindow.css';
import '../DragExhibit.css';

type AtTheDrop = {readonly event: DragEvent<HTMLElement>; readonly sent: EventsSent};

const carried: Record<MovesBy, (atTheDrop: AtTheDrop) => string | undefined> = {
  nothing: () => undefined,
  'the payload': ({event}) => event.dataTransfer.getData('text/plain'),
  'the held item': ({sent}) => eventsSent.itemHeld(sent).either(held => held, () => undefined)
};

const pointerOverNeighbor = ({clientX, currentTarget}: DragEvent<HTMLElement>, drawnAt: number) => {
  const {left, width} = currentTarget.getBoundingClientRect();
  return {pointerX: clientX, left, width, drawnAt};
};

export const ThreeItemsWindow: FC = () => {
  const {items: {order, sent}, dispatch} = useThreeItems();
  const {accepts, movesBy, makesRoom, readsOnDragOver} = useThreeItemsHandling();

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
                pointerOverNeighbor: makesRoom ? pointerOverNeighbor(event, drawnAt) : undefined,
                readDuringTheDrag: readsOnDragOver ? event.dataTransfer.getData('text/plain') : undefined
              }));
            }}
            onDrop={event => {
              event.preventDefault();
              dispatch(threeItems.dropped(letter, carried[movesBy]({event, sent})));
            }}
            onDragEnd={() => dispatch(threeItems.ended)}>{letter}</li>)}
      </ol>
      <p className="events-sent paragraph"><span className="caption uppercase">Events the browser sent</span> <span
        className="monospaced">{eventsSent.toldOf(sent)}</span></p>
    </section>
  </figure>;
};
