import {DragEvent, FC} from 'react';
import {classes} from '@components';
import {usePagePaints} from '@page/pagePaints';
import {not, nothing} from '@ryandur/sand';
import {sentEvents} from '../sentEvents';
import {threeItems} from '../threeItems';
import {useThreeItems} from '../threeItemsState';
import {useThreeItemsBehavior, behaviorTraits} from '../threeItemsBehavior';
import {itemSlide} from '../../itemSlide';
import {dropReading} from './dropReading';
import '@pages/Demos/LittleWindow.css';
import '../../DragExhibit.css';
import '../../LeftBehind.css';
import '../../SortableList.css';

const hoveredNeighbor = ({clientX, currentTarget}: DragEvent<HTMLElement>, drawnAt: number) => {
  const {left, width} = currentTarget.getBoundingClientRect();
  return {pointerX: clientX, left, width, drawnAt};
};

export const ThreeItemsFigure: FC = () => {
  const {items: {order, sent, slideStarts}, dispatch} = useThreeItems();
  const behavior = useThreeItemsBehavior();
  const paints = usePagePaints();
  const letInWhileMakingRoom = (event: DragEvent<HTMLElement>): void => {
    if (behaviorTraits[behavior].makesRoom) event.preventDefault();
  };
  const isLeftBehind = (letter: string): boolean =>
    sentEvents.itemPictured(sent).map(pictured => pictured === letter).orElse(false);

  return <figure className="little-window outlined-card">
    <figcaption className="little-bar captioned-bar">
      The window · {behaviorTraits[behavior].instruction}</figcaption>
    <section className="little-view filled-by-its-items">
      <ol className="three-items" onDragLeave={event => {
        const {currentTarget, relatedTarget} = event;
        if (not(relatedTarget instanceof Node && currentTarget.contains(relatedTarget))) {
          dispatch(threeItems.leftTheList);
        }
      }} onDragEnter={letInWhileMakingRoom} onDragOver={letInWhileMakingRoom} onDrop={event => {
        if (behaviorTraits[behavior].makesRoom && event.target === event.currentTarget) {
          event.preventDefault();
          dispatch(threeItems.dropped({on: 'the list', carried: nothing()}));
        }
      }}>
        {order.map((letter, drawnAt) => {
          const slide = itemSlide(slideStarts, letter);
          return <li className={classes.of('item-tile claim plan-blue hairline-outline rounded-corners',
            behaviorTraits[behavior].marksTheQuarters && 'quarter-marked',
            behaviorTraits[behavior].fadesTheLifted && isLeftBehind(letter) && 'left-behind',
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
            if (behaviorTraits[behavior].accepts) {
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
            }
            dispatch(threeItems.draggedOver(letter, {
              hoveredNeighbor: behaviorTraits[behavior].makesRoom
                ? hoveredNeighbor(event, drawnAt)
                : undefined,
              readDuringTheDrag: behaviorTraits[behavior].readsOnDragOver
                ? event.dataTransfer.getData('text/plain')
                : undefined
            }));
          }}
          onDrop={event => {
            event.preventDefault();
            dispatch(threeItems.dropped({on: letter,
              carried: dropReading.carried(behavior, {readPayload: () => event.dataTransfer.getData('text/plain'), sent})}));
          }}
          onDragEnd={() => dispatch(threeItems.ended)}>{letter}</li>;
        })}
      </ol>
      <p className="events-sent paragraph"><span className="caption uppercase">Events the browser sent</span> <span
        className="monospaced">{sentEvents.toldOf(sent)}</span></p>
    </section>
  </figure>;
};
