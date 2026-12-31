import {FC, PropsWithChildren, useEffect, useLayoutEffect, useReducer} from 'react';
import {has, is, Maybe, maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {useEnvironment} from '@environment';
import {usePageTime} from '@page/pageTime';
import {bannerChange, useBannerDispatch} from '@banners';
import {tableFrameState} from './tableFrameState';
import {useFrameSource} from '../useFrameSource';
import {TableFrameChange, tableFrameChange} from './tableFrameChange';
import {useFrameFacts} from '../useFrameFacts';
import {FrameReadinessContext} from '../frameReadinessContext';
import {frameFactsChange} from '../frameFactsChange';
import {useReaderChoices} from '../useReaderChoices';
import {useFrameHearing} from './useFrameHearing';
import {useFrameTelling} from './useFrameTelling';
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
  const {title, assembled} = useFrameSource();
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

  useFrameHearing({onChoicesApplied: () => dispatch(tableFrameChange.choicesApplied())});
  useFrameTelling({waitingForFrame});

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
