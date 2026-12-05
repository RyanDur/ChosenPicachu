import {FC, PropsWithChildren, useContext, useEffect, useReducer} from 'react';
import {has, is, Maybe, maybe, not} from '@ryandur/sand';
import {classNames} from '@components';
import {useEnvironment} from '@environment';
import {usePageMessages} from '@page';
import {bannerChange, useBannerDispatch} from '@banners';
import {tableFrame} from './table-frame';
import {TableFrameSource} from './table-frame-source';
import {TableFrameChange, tableFrameChange} from './table-frame-change';
import {useFramedTableTold} from './useFramedTableTold';
import {frameHeardChange} from './frame-heard-change';
import {tableTold} from '../table-told';
import {readerChose} from '../readerChose';
import {readerChoseApplied} from '../readerChoseApplied';
import {useReadersChoices} from '../useReadersChoices';
import './TableFrame.css';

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
  const [{frameMarkup, frame, body, height, choicesApplied}, dispatch] =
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

  const readerChoices = useReadersChoices();
  const dispatchHeard = useFramedTableTold().dispatch;
  const page = usePageMessages();
  useEffect(() => maybe(frame).mBind(watched => maybe(watched.contentWindow)).map(framed => {
    const hearing = ({source, origin, data}: MessageEvent): void => {
      if (source === framed && origin === page.origin) {
        tableTold.heard(data).map(told => dispatchHeard(frameHeardChange.told(told)));
        if (readerChoseApplied.heard(data)) {
          dispatch(tableFrameChange.choicesApplied());
        }
      }
    };
    page.addEventListener('message', hearing);
    return () => page.removeEventListener('message', hearing);
  }).orElse(() => undefined), [frame, dispatchHeard, page]);

  useEffect(() => {
    maybe(body).mBind(() => maybe(frame)).mBind(watched => maybe(watched.contentWindow)).map(framed =>
      readerChoices.whenChosen(chose => framed.postMessage(readerChose.telling(chose), page.origin)));
  }, [frame, body, readerChoices, page]);

  const stood = is(frame) && readerChoices.settledWhen(choicesApplied);

  return <>
    {has(frameMarkup) && <iframe className={classNames('table-frame', not(stood) && 'concealed')}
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
