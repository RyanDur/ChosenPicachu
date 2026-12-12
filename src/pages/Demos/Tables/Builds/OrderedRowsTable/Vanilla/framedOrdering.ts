import {maybe, Maybe} from '@ryandur/sand';
import {Sort} from '@components/DragSortableTable/model';
import {MarketStore} from '@pages/Demos/Market';
import {choicesMessage} from '../../../choicesMessage';
import {framesPage} from '../../../Frame/Vanilla';
import {orderedBy} from '../../../orderedBy';
import {orderedByMessage} from '../../../orderedByMessage';

const sharedWithThePage = (framed: Window, table: HTMLTableElement, market: MarketStore): void => {
  const given = (ordering: Maybe<Sort>): void => {
    orderedBy.given(ordering, market.state.arrangement.sort).map(asked => market.dispatch(asked));
  };
  framed.addEventListener('message', heard => {
    if (framesPage.sent(framed, heard)) {
      choicesMessage.heard(heard.data).mBind(({ordered}) => maybe(ordered))
        .map(written => given(orderedBy.sortIn(written)));
      orderedByMessage.heard(heard.data).map(given);
    }
  });
  table.addEventListener('sorted', ({detail: {column, direction}}) => {
    const ordering = direction.map((chosen): Sort => ({column, direction: chosen}));
    framed.parent.postMessage(orderedByMessage.telling(ordering), framed.origin);
  });
};

export const framedOrdering = {sharedWithThePage};
