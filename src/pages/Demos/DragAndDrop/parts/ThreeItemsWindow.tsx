import {DragEvent, FC, useState} from 'react';
import {not} from '@ryandur/sand';
import {EventsSent, eventsSent} from './events-sent';
import {threeItems} from './three-items';
import '@pages/Demos/LittleWindow.css';
import '../DragExhibit.css';

export type Dropped = {
  readonly data: DataTransfer;
  readonly onto: string;
  readonly order: readonly string[];
  readonly sent: EventsSent;
};

type Props = {
  readonly overItem: (event: DragEvent) => void;
  readonly orderAfterDrop: (dropped: Dropped) => readonly string[];
};

export const ThreeItemsWindow: FC<Props> = ({overItem, orderAfterDrop}) => {
  const [order, setOrder] = useState(threeItems.letters);
  const [sent, send] = useState(eventsSent.none);

  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">
      The window · drag one item onto another</figcaption>
    <section className="little-view">
      <ol className="three-items" onDragLeave={event => {
        const {currentTarget, relatedTarget} = event;
        if (not(relatedTarget instanceof Node && currentTarget.contains(relatedTarget))) send(eventsSent.left);
      }}>
        {order.map(letter =>
          <li className="little-box plan-blue hairline-outline rounded-corners" key={letter} draggable
            onDragStart={event => {
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('text/plain', letter);
              send(eventsSent.startedOn(letter));
            }}
            onDragOver={event => {
              overItem(event);
              send(current => eventsSent.overOn(current, letter));
            }}
            onDrop={event => {
              event.preventDefault();
              setOrder(orderAfterDrop({data: event.dataTransfer, onto: letter, order, sent}));
              send(current => eventsSent.droppedOn(current, letter));
            }}
            onDragEnd={() => send(eventsSent.ended)}>{letter}</li>)}
      </ol>
      <p className="events-sent paragraph"><span className="caption uppercase">Events the browser sent</span> <span
        className="monospaced">{eventsSent.toldOf(sent)}</span></p>
    </section>
  </figure>;
};
