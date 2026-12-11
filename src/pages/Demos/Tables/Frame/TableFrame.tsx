import {FC, PropsWithChildren, useContext, useEffect, useReducer} from 'react';
import {NavigationType, useNavigationType} from 'react-router';
import {has, is, Maybe, maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {useEnvironment} from '@environment';
import {usePageMessages} from '@page';
import {useDecodedSearchParams} from '@navigation/search-params';
import {bannerChange, useBannerDispatch} from '@banners';
import {tableFrame} from './table-frame';
import {TableFrameSource} from './table-frame-source';
import {TableFrameChange, tableFrameChange} from './table-frame-change';
import {useFramedTableTold} from './useFramedTableTold';
import {frameHeardChange} from './frame-heard-change';
import {tableTold} from '../table-told';
import {choicesMessage} from '../choicesMessage';
import {choicesAppliedMessage} from '../choicesAppliedMessage';
import {useChosenForTheTable} from '../useChosenForTheTable';
import {columnOrder} from '../columnOrder';
import {columnsMovedMessage} from '../columnsMovedMessage';
import './TableFrame.css';

const millisecondsTheFrameHasToApplyTheChoices = 1000;

const bodyOf = (frame: HTMLIFrameElement): Maybe<HTMLElement> =>
  maybe(frame.contentDocument).mBind(({body}) => maybe(body));

const blockPaddingOf = (frame: HTMLIFrameElement): number => {
  const {paddingBlockStart, paddingBlockEnd} = getComputedStyle(frame);
  return parseFloat(paddingBlockStart) + parseFloat(paddingBlockEnd);
};

const measured = (frame: HTMLIFrameElement, body: HTMLElement, dispatch: (change: TableFrameChange) => void): void => {
  const bodyHeight = Math.ceil(body.getBoundingClientRect().height);
  if (bodyHeight > 0) {
    dispatch(tableFrameChange.grown(bodyHeight + blockPaddingOf(frame)));
  }
};

export const TableFrame: FC<PropsWithChildren> = ({children}) => {
  const {title, assembled} = useContext(TableFrameSource);
  const {tradeFeed, tradeHistory, tradeProduct} = useEnvironment();
  const dispatchBanner = useBannerDispatch();
  const [{frameMarkup, frame, body, height, waitingForTheFrame}, dispatch] =
    useReducer(tableFrame.reduce, tableFrame.initial);

  useEffect(() => assembled({tradeFeed, tradeHistory, tradeProduct})
    .onSuccess(frameMarkup => dispatch(tableFrameChange.assembled(frameMarkup)))
    .onFailure(() => dispatchBanner(bannerChange.raised('the table could not be assembled')))
    .cancel, [assembled, tradeFeed, tradeHistory, tradeProduct, dispatchBanner]);

  useEffect(() => maybe(frame).mBind(watched => maybe(body).map(frameBody => {
    const watcher = new ResizeObserver(() => measured(watched, frameBody, dispatch));
    watcher.observe(watched);
    watcher.observe(frameBody);
    return () => watcher.disconnect();
  })).orElse(() => undefined), [frame, body]);

  useEffect(() => maybe(body).map(() => {
    const giveUp = setTimeout(() => dispatch(tableFrameChange.gaveUpWaiting()),
      millisecondsTheFrameHasToApplyTheChoices);
    return () => clearTimeout(giveUp);
  }).orElse(() => undefined), [body]);

  const chosenForTheTable = useChosenForTheTable();
  const dispatchHeard = useFramedTableTold().dispatch;
  const page = usePageMessages();
  const {[columnOrder.name]: written, keep} = useDecodedSearchParams({[columnOrder.name]: columnOrder.decoder});
  useEffect(() => maybe(frame).mBind(watched => maybe(watched.contentWindow)).map(framed => {
    const hearing = ({source, origin, data}: MessageEvent): void => {
      if (source === framed && origin === page.origin) {
        tableTold.heard(data).map(told => dispatchHeard(frameHeardChange.told(told)));
        columnsMovedMessage.heard(data).map(columns =>
          keep({[columnOrder.name]: columns}, {replace: columnOrder.alreadyWritten(columns, written)}));
        if (choicesAppliedMessage.heard(data)) {
          dispatch(tableFrameChange.choicesApplied());
        }
      }
    };
    page.addEventListener('message', hearing);
    return () => page.removeEventListener('message', hearing);
  }).orElse(() => undefined), [frame, dispatchHeard, page, keep, written]);

  const cameFromOutside = useNavigationType() === NavigationType.Pop;
  const tellsTheOrder = waitingForTheFrame || cameFromOutside;
  useEffect(() => {
    maybe(body).mBind(() => maybe(frame)).mBind(watched => maybe(watched.contentWindow)).map(framed =>
      chosenForTheTable.whenChosen(({widths, numbers, columns}) => framed.postMessage(
        choicesMessage.telling(tellsTheOrder ? {widths, numbers, columns} : {widths, numbers}), page.origin)));
  }, [frame, body, chosenForTheTable, page, tellsTheOrder]);

  const stood = is(frame) && chosenForTheTable.settledWhen(not(waitingForTheFrame));

  return <>
    {has(frameMarkup) && <iframe className={classes.of('table-frame', not(stood) && 'concealed')}
      title={title}
      style={has(height) ? {'--stage-block-size': `${height}px`} : undefined}
      onLoad={({currentTarget}) => bodyOf(currentTarget).map(frameBody => {
        dispatch(tableFrameChange.loaded(currentTarget, frameBody));
        dispatchHeard(frameHeardChange.stood());
        measured(currentTarget, frameBody, dispatch);
      })}
      srcDoc={frameMarkup}/>}
    {not(stood) && children}
  </>;
};
