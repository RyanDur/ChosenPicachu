import {FC, PropsWithChildren, useCallback, useEffect, useEffectEvent, useLayoutEffect, useReducer} from 'react';
import {has, is, Maybe, maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {useEnvironment} from '@environment';
import {usePage} from '@page/thePage';
import {bannerChange, useBannerDispatch} from '@banners';
import {tableFrameState} from './tableFrameState';
import {useFrameSource} from '../useFrameSource';
import {TableFrameChange, tableFrameChange} from './tableFrameChange';
import {useFrameHeard} from '../useFrameHeard';
import {FrameReadinessContext} from '../frameReadinessContext';
import {frameHeardChange} from '../frameHeardChange';
import {toldByTheTable} from '../../toldByTheTable';
import {rowsToldMessage} from '../../rowsToldMessage';
import {choicesMessage, Chose} from '../../choicesMessage';
import {chosenColumns, ColumnsChosen} from '../../chosenColumns';
import {chosenRows, RowsChosen} from '../../chosenRows';
import {choicesAppliedMessage} from '../../choicesAppliedMessage';
import {useChosenForTheTable} from '../../useChosenForTheTable';
import {columnOrder} from '../../columnOrder';
import {columnsMovedMessage} from '../../columnsMovedMessage';
import {useColumnOrder} from '../../useColumnOrder';
import {rowOrder} from '../../rowOrder';
import {rowsMovedMessage} from '../../rowsMovedMessage';
import {useRowOrder} from '../../useRowOrder';
import {useOrderTraversed} from '../../useOrderTraversed';
import {useRowsTraversed} from '../../useRowsTraversed';
import {orderedByMessage, OrderedBy} from '../../orderedByMessage';
import {useOrderedBy} from '../../useOrderedBy';
import {useOrderingTraversed} from '../../useOrderingTraversed';
import {columnShares} from '../../columnShares';
import {columnsResizedMessage} from '../../columnsResizedMessage';
import {chosenShares, SharesChosen} from '../../chosenShares';
import {sharesForgottenMessage, SharesForgotten} from '../../sharesForgottenMessage';
import {historyTraversedMessage, HistoryTraversed} from '../../historyTraversedMessage';
import {useColumnShares} from '../../useColumnShares';
import {useSharesTraversed} from '../../useSharesTraversed';
import './TableFrame.css';

const millisecondsTheFrameHasToApplyTheChoices = 1000;

const bodyOf = (frame: HTMLIFrameElement): Maybe<HTMLElement> =>
  maybe(frame.contentDocument).mBind(({body}) => maybe(body));

const measured = (body: HTMLElement, dispatch: (change: TableFrameChange) => void): void => {
  const bodyHeight = Math.ceil(body.getBoundingClientRect().height);
  if (bodyHeight > 0) {
    dispatch(tableFrameChange.grown({height: bodyHeight}));
  }
};

export const TableFrame: FC<PropsWithChildren> = ({children}) => {
  const chosenForTheTable = useChosenForTheTable();
  const dispatchHeard = useFrameHeard().dispatch;
  const {title, assembled, movesColumns, movesRows, ordersRows, resizesColumns} = useFrameSource();
  const {tradeFeed, tradeHistory, tradeProduct} = useEnvironment();
  const dispatchBanner = useBannerDispatch();
  const [{frameMarkup, frame, body, height, waitingForTheFrame}, dispatch] =
    useReducer(tableFrameState.reduce, tableFrameState.initial);

  useEffect(() => assembled({tradeFeed, tradeHistory, tradeProduct})
    .onSuccess(frameMarkup => dispatch(tableFrameChange.assembled({frameMarkup})))
    .onFailure(() => dispatchBanner(bannerChange.raised('the table could not be assembled')))
    .cancel, [assembled, tradeFeed, tradeHistory, tradeProduct, dispatchBanner]);

  useEffect(() => maybe(frame).mBind(watched => maybe(body).map(frameBody => {
    const watcher = new ResizeObserver(() => measured(frameBody, dispatch));
    watcher.observe(watched);
    watcher.observe(frameBody);
    return () => watcher.disconnect();
  })).orElse(() => undefined), [frame, body]);

  useEffect(() => maybe(body).map(waitedOn => {
    const giveUp = setTimeout(() => dispatch(tableFrameChange.gaveUpWaiting({body: waitedOn})),
      millisecondsTheFrameHasToApplyTheChoices);
    return () => clearTimeout(giveUp);
  }).orElse(() => undefined), [body]);

  const page = usePage();
  const {keepFramedLanding} = useColumnOrder();
  const keepFramedRows = useRowOrder().keepFramedLanding;
  const {keepFramedChosen} = useOrderedBy();
  const {keepFramedResized} = useColumnShares();
  useEffect(() => maybe(frame).mBind(watched => maybe(watched.contentWindow)).map(framed => {
    const hearing = ({source, origin, data}: MessageEvent): void => {
      if (source === framed && origin === page.origin) {
        toldByTheTable.heard(data).map(told => dispatchHeard(frameHeardChange.told({told})));
        rowsToldMessage.heard(data).map(told => dispatchHeard(frameHeardChange.rowsTold({told})));
        columnsMovedMessage.heard(data).map(columns => keepFramedLanding(columnOrder.readKnown(columns)));
        rowsMovedMessage.heard(data).map(rows => keepFramedRows(rowOrder.readKnown(rows)));
        orderedByMessage.heard(data).map(keepFramedChosen);
        columnsResizedMessage.heard(data).map(keepFramedResized);
        if (choicesAppliedMessage.heard(data)) {
          dispatch(tableFrameChange.choicesApplied());
        }
      }
    };
    page.addEventListener('message', hearing);
    return () => page.removeEventListener('message', hearing);
  }).orElse(() => undefined),
  [frame, dispatchHeard, page, keepFramedLanding, keepFramedRows, keepFramedChosen, keepFramedResized]);

  const tellTheFrame = useCallback((
    told: Chose | ColumnsChosen | RowsChosen | OrderedBy | SharesChosen | SharesForgotten | HistoryTraversed
  ): void => {
    maybe(body).mBind(() => maybe(frame)).mBind(watched => maybe(watched.contentWindow)).map(framed =>
      framed.postMessage(told, page.origin));
  }, [frame, body, page]);
  useEffect(() => {
    const traversed = (): void => tellTheFrame(historyTraversedMessage.telling());
    page.addEventListener('popstate', traversed);
    return () => page.removeEventListener('popstate', traversed);
  }, [page, tellTheFrame]);
  const owedTheOrder = useEffectEvent((): boolean => waitingForTheFrame);
  useEffect(() => {
    chosenForTheTable.whenChosen(chose =>
      tellTheFrame(choicesMessage.telling(owedTheOrder() ? chose : {widths: chose.widths, numbers: chose.numbers})));
  }, [chosenForTheTable, tellTheFrame]);
  useOrderTraversed(useCallback(traversed => {
    if (movesColumns) {
      tellTheFrame(chosenColumns.telling(columnOrder.writtenFrom(traversed)));
    }
  }, [tellTheFrame, movesColumns]));
  useRowsTraversed(useCallback(traversed => {
    if (movesRows) {
      tellTheFrame(chosenRows.telling(rowOrder.writtenFrom(traversed)));
    }
  }, [tellTheFrame, movesRows]));
  useOrderingTraversed(useCallback(traversed => {
    if (ordersRows) {
      tellTheFrame(orderedByMessage.telling(traversed));
    }
  }, [tellTheFrame, ordersRows]));
  useSharesTraversed(useCallback(traversed => {
    if (resizesColumns) {
      tellTheFrame(traversed.either(
        given => chosenShares.telling(columnShares.writtenFrom(given)),
        () => sharesForgottenMessage.telling()));
    }
  }, [tellTheFrame, resizesColumns]));

  const stood = is(frame) && chosenForTheTable.settledWhen(not(waitingForTheFrame));
  useLayoutEffect(() => {
    if (stood) {
      dispatchHeard(frameHeardChange.stood());
    }
  }, [stood, dispatchHeard]);

  return <>
    {has(frameMarkup) && <iframe className={classes.of('table-frame full-bleed', not(stood) && 'concealed')}
      title={title}
      style={has(height) ? {'--stage-block-size': `${height}px`} : undefined}
      onLoad={({currentTarget}) => bodyOf(currentTarget).map(frameBody => {
        dispatch(tableFrameChange.loaded({frame: currentTarget, body: frameBody}));
        maybe(currentTarget.contentWindow).map(framed => dispatchHeard(frameHeardChange.loaded({framed})));
        measured(frameBody, dispatch);
      })}
      srcDoc={frameMarkup}/>}
    <FrameReadinessContext value={stood}>{children}</FrameReadinessContext>
  </>;
};
