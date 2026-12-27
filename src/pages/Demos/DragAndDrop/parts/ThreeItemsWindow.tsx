import {DragEvent, FC} from 'react';
import {classes} from '@components';
import {usePagePaints} from '@page';
import {not, nothing} from '@ryandur/sand';
import {eventsSent} from './events-sent';
import {threeItems} from './three-items';
import {useThreeItems} from './ThreeItemsContext';
import {useThreeItemsBehavior, whatTheListDoes} from './ThreeItemsBehavior';
import {itemSlide} from '../itemSlide';
import {atTheDrop} from './atTheDrop';
import '@pages/Demos/LittleWindow.css';
import '../DragExhibit.css';
import '../fading.css';
import '../sortable-list.css';

const pointerOverNeighbor = ({clientX, currentTarget}: DragEvent<HTMLElement>, drawnAt: number) => {
  const {left, width} = currentTarget.getBoundingClientRect();
  return {pointerX: clientX, left, width, drawnAt};
};

export const ThreeItemsWindow: FC = () => {
  const {items: {order, sent, slideStarts}, dispatch} = useThreeItems();
  const behavior = useThreeItemsBehavior();
  const paints = usePagePaints();
  const letInWhileMakingRoom = (event: DragEvent<HTMLElement>): void => {
    if (whatTheListDoes[behavior].makesRoom) event.preventDefault();
  };
  const isLeftBehind = (letter: string): boolean =>
    eventsSent.itemPictured(sent).map(pictured => pictured === letter).orElse(false);

  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption className="little-bar caption uppercase field hairline-rule-below">
      The window · {whatTheListDoes[behavior].instruction}</figcaption>
    <section className="little-view">
      <ol className="three-items" onDragLeave={event => {
        const {currentTarget, relatedTarget} = event;
        if (not(relatedTarget instanceof Node && currentTarget.contains(relatedTarget))) {
          dispatch(threeItems.leftTheList);
        }
      }} onDragEnter={letInWhileMakingRoom} onDragOver={letInWhileMakingRoom} onDrop={event => {
        if (whatTheListDoes[behavior].makesRoom && event.target === event.currentTarget) {
          event.preventDefault();
          dispatch(threeItems.dropped({on: 'the list', carried: nothing()}));
        }
      }}>
        {order.map((letter, drawnAt) => {
          const slide = itemSlide(slideStarts, letter);
          return <li className={classes.of('little-box plan-blue hairline-outline rounded-corners',
            whatTheListDoes[behavior].marksTheQuarters && 'quarter-marked',
            whatTheListDoes[behavior].fadesTheLifted && isLeftBehind(letter) && 'left-behind',
            slide.className())}
          style={slide.startingPlace()}
          onAnimationEnd={() => dispatch(threeItems.slid({on: letter}))}
          key={letter} draggable
          onDragStart={event => {
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', letter);
            dispatch(threeItems.started({on: letter}));
            paints.requestAnimationFrame(() => dispatch(threeItems.pictureTaken));
          }}
          onDragOver={event => {
            if (whatTheListDoes[behavior].accepts) {
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
            }
            dispatch(threeItems.draggedOver(letter, {
              pointerOverNeighbor: whatTheListDoes[behavior].makesRoom
                ? pointerOverNeighbor(event, drawnAt)
                : undefined,
              readDuringTheDrag: whatTheListDoes[behavior].readsOnDragOver
                ? event.dataTransfer.getData('text/plain')
                : undefined
            }));
          }}
          onDrop={event => {
            event.preventDefault();
            dispatch(threeItems.dropped({on: letter,
              carried: atTheDrop.carried(behavior, {readPayload: () => event.dataTransfer.getData('text/plain'), sent})}));
          }}
          onDragEnd={() => dispatch(threeItems.ended)}>{letter}</li>;
        })}
      </ol>
      <p className="events-sent paragraph"><span className="caption uppercase">Events the browser sent</span> <span
        className="monospaced">{eventsSent.toldOf(sent)}</span></p>
    </section>
  </figure>;
};
