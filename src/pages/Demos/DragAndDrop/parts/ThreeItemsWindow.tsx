import {FC, useReducer} from 'react';
import {not} from '@ryandur/sand';
import {eventsSent} from './events-sent';
import {threeItems} from './three-items';
import '@pages/Demos/LittleWindow.css';
import '../DragExhibit.css';

type Props = {
  readonly accepts: boolean;
  readonly moves?: boolean;
};

export const ThreeItemsWindow: FC<Props> = ({accepts, moves = false}) => {
  const [{order, sent}, happen] = useReducer(threeItems.next(moves), threeItems.untouched);

  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">
      The window · drag one item onto another</figcaption>
    <section className="little-view">
      <ol className="three-items" onDragLeave={event => {
        const {currentTarget, relatedTarget} = event;
        if (not(relatedTarget instanceof Node && currentTarget.contains(relatedTarget))) happen({type: 'left'});
      }}>
        {order.map(letter =>
          <li className="little-box plan-blue hairline-outline rounded-corners" key={letter} draggable
            onDragStart={event => {
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('text/plain', letter);
              happen({type: 'started', on: letter});
            }}
            onDragOver={event => {
              if (accepts) {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
              }
              happen({type: 'over', on: letter});
            }}
            onDrop={event => {
              event.preventDefault();
              happen({type: 'dropped', on: letter, carried: event.dataTransfer.getData('text/plain')});
            }}
            onDragEnd={() => happen({type: 'ended'})}>{letter}</li>)}
      </ol>
      <p className="events-sent paragraph"><span className="caption uppercase">Events the browser sent</span> <span
        className="monospaced">{eventsSent.toldOf(sent)}</span></p>
    </section>
  </figure>;
};
