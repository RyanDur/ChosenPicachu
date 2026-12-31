import {FC, PropsWithChildren, useCallback, useEffect, useEffectEvent, useLayoutEffect, useReducer} from 'react';
import {has, is, Maybe, maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {useEnvironment} from '@environment';
import {usePageTime} from '@page/pageTime';
import {usePage} from '@page/pageWindow';
import {bannerChange, useBannerDispatch} from '@banners';
import {tableFrameState} from './tableFrameState';
import {useFrameSource} from '../useFrameSource';
import {TableFrameChange, tableFrameChange} from './tableFrameChange';
import {useFrameFacts} from '../useFrameFacts';
import {FrameReadinessContext} from '../frameReadinessContext';
import {frameFactsChange} from '../frameFactsChange';
import {tableFacts, rowsFactsMessage} from '../../tableFacts';
import {choicesMessage, Chose, choicesAppliedMessage} from '../../readerChoices';
import {chosenColumns, ColumnsChosen, columnOrder, columnsMovedMessage} from '../../columnOrder';
import {chosenRows, RowsChosen, rowOrder, rowsMovedMessage} from '../../rowOrder';
import {useReaderChoices} from '../useReaderChoices';
import {
  useColumnOrder, useRowOrder, useColumnTraversal, useRowTraversal, useColumnSort, useSortTraversal,
  useColumnShares, useShareTraversal
} from '../../keptArrangement';
import {columnSortMessage, ColumnSorted} from '../../ordering';
import {
  columnShares, columnsResizedMessage, chosenShares, SharesChosen, sharesForgottenMessage, SharesForgotten
} from '../../columnShares';
import {historyTraversedMessage, HistoryTraversed} from '../historyTraversedMessage';
import './TableFrame.css';

const choicesWaitMilliseconds = 1000;

const bodyOf = (frame: HTMLIFrameElement): Maybe<HTMLElement> =>
  maybe(frame.contentDocument).mBind(({body}) => maybe(body));

const measured = (body: HTMLElement, dispatch: (change: TableFrameChange) => void): void => {
  const bodyHeight = Math.ceil(body.getBoundingClientRect().height);
  if (bodyHeight > 0) {
    dispatch(tableFrameChange.grown({height: bodyHeight}));
  }
};

export const TableFrame: FC<PropsWithChildren> = ({children}) => {
  const readerChoices = useReaderChoices();
  const dispatchFrameFacts = useFrameFacts().dispatch;
  const {title, assembled, movesColumns, movesRows, ordersRows, resizesColumns} = useFrameSource();
  const {tradeFeed, tradeHistory, tradeProduct} = useEnvironment();
  const dispatchBanner = useBannerDispatch();
  const {after} = usePageTime();
  const [{frameMarkup, frame, body, height, waitingForFrame}, dispatch] =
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

  useEffect(() => maybe(body)
    .map(waitedOn => after(choicesWaitMilliseconds, () => dispatch(tableFrameChange.gaveUpWaiting({body: waitedOn}))))
    .orElse(() => undefined), [body, after]);

  const page = usePage();
  const {keepFramedLanding} = useColumnOrder();
  const keepFramedRows = useRowOrder().keepFramedLanding;
  const {keepFramedChosen} = useColumnSort();
  const {keepFramedResized} = useColumnShares();
  useEffect(() => maybe(frame).mBind(watched => maybe(watched.contentWindow)).map(framed => {
    const hearing = ({source, origin, data}: MessageEvent): void => {
      if (source === framed && origin === page.origin) {
        tableFacts.heard(data).map(facts => dispatchFrameFacts(frameFactsChange.told({facts})));
        rowsFactsMessage.heard(data).map(facts => dispatchFrameFacts(frameFactsChange.rowsTold({facts})));
        columnsMovedMessage.heard(data).map(columns => keepFramedLanding(columnOrder.readKnown(columns)));
        rowsMovedMessage.heard(data).map(rows => keepFramedRows(rowOrder.readKnown(rows)));
        columnSortMessage.heard(data).map(keepFramedChosen);
        columnsResizedMessage.heard(data).map(keepFramedResized);
        if (choicesAppliedMessage.heard(data)) {
          dispatch(tableFrameChange.choicesApplied());
        }
      }
    };
    page.addEventListener('message', hearing);
    return () => page.removeEventListener('message', hearing);
  }).orElse(() => undefined),
  [frame, dispatchFrameFacts, page, keepFramedLanding, keepFramedRows, keepFramedChosen, keepFramedResized]);

  const tellFrame = useCallback((
    message: Chose | ColumnsChosen | RowsChosen | ColumnSorted | SharesChosen | SharesForgotten | HistoryTraversed
  ): void => {
    maybe(body).mBind(() => maybe(frame)).mBind(watched => maybe(watched.contentWindow)).map(framed =>
      framed.postMessage(message, page.origin));
  }, [frame, body, page]);
  useEffect(() => {
    const traversed = (): void => tellFrame(historyTraversedMessage.telling());
    page.addEventListener('popstate', traversed);
    return () => page.removeEventListener('popstate', traversed);
  }, [page, tellFrame]);
  const owedOrder = useEffectEvent((): boolean => waitingForFrame);
  useEffect(() => {
    readerChoices.whenChosen(chose =>
      tellFrame(choicesMessage.telling(owedOrder() ? chose : {widths: chose.widths, numbers: chose.numbers})));
  }, [readerChoices, tellFrame]);
  useColumnTraversal(useCallback(traversed => {
    if (movesColumns) {
      tellFrame(chosenColumns.telling(columnOrder.writtenFrom(traversed)));
    }
  }, [tellFrame, movesColumns]));
  useRowTraversal(useCallback(traversed => {
    if (movesRows) {
      tellFrame(chosenRows.telling(rowOrder.writtenFrom(traversed)));
    }
  }, [tellFrame, movesRows]));
  useSortTraversal(useCallback(traversed => {
    if (ordersRows) {
      tellFrame(columnSortMessage.telling(traversed));
    }
  }, [tellFrame, ordersRows]));
  useShareTraversal(useCallback(traversed => {
    if (resizesColumns) {
      tellFrame(traversed.either(
        given => chosenShares.telling(columnShares.writtenFrom(given)),
        () => sharesForgottenMessage.telling()));
    }
  }, [tellFrame, resizesColumns]));

  const stood = is(frame) && readerChoices.settledWhen(not(waitingForFrame));
  useLayoutEffect(() => {
    if (stood) {
      dispatchFrameFacts(frameFactsChange.stood());
    }
  }, [stood, dispatchFrameFacts]);

  return <>
    {has(frameMarkup) && <iframe className={classes.of('table-frame full-bleed', not(stood) && 'concealed')}
      title={title}
      style={has(height) ? {'--stage-block-size': `${height}px`} : undefined}
      onLoad={({currentTarget}) => bodyOf(currentTarget).map(frameBody => {
        dispatch(tableFrameChange.loaded({frame: currentTarget, body: frameBody}));
        maybe(currentTarget.contentWindow).map(framed => dispatchFrameFacts(frameFactsChange.loaded({framed})));
        measured(frameBody, dispatch);
      })}
      srcDoc={frameMarkup}/>}
    <FrameReadinessContext value={stood}>{children}</FrameReadinessContext>
  </>;
};
