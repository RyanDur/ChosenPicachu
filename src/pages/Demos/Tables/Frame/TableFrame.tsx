import {FC, PropsWithChildren, useContext, useEffect, useReducer} from 'react';
import {has, is, Maybe, maybe, not} from '@ryandur/sand';
import {classNames} from '@components';
import {useEnvironment} from '@environment';
import {bannerChange, useBannerDispatch} from '@banners';
import {tableFrame} from './table-frame';
import {TableFrameSource} from './table-frame-source';
import {TableFrameChange, tableFrameChange} from './table-frame-change';
import './TableFrame.css';

const bodyOf = (frame: HTMLIFrameElement): Maybe<HTMLElement> =>
  maybe(frame.contentDocument).mBind(({body}) => maybe(body));

const blockPaddingOf = (frame: HTMLIFrameElement): number => {
  const {paddingBlockStart, paddingBlockEnd} = getComputedStyle(frame);
  return parseFloat(paddingBlockStart) + parseFloat(paddingBlockEnd);
};

const measured = (frame: HTMLIFrameElement, body: HTMLElement, dispatch: (change: TableFrameChange) => void): void => {
  const contentHeight = Math.ceil(body.getBoundingClientRect().height);
  if (contentHeight > 0) {
    dispatch(tableFrameChange.grown(contentHeight + blockPaddingOf(frame)));
  }
};

export const TableFrame: FC<PropsWithChildren> = ({children}) => {
  const {title, assembled} = useContext(TableFrameSource);
  const {tradeFeed, tradeHistory, tradeProduct} = useEnvironment();
  const dispatchBanner = useBannerDispatch();
  const [{frameMarkup, frame, body, height}, dispatch] = useReducer(tableFrame.reduce, tableFrame.initial);

  useEffect(() => assembled({tradeFeed, tradeHistory, tradeProduct})
    .onSuccess(frameMarkup => dispatch(tableFrameChange.assembled(frameMarkup)))
    .onFailure(() => dispatchBanner(bannerChange.raised('the table could not be assembled')))
    .cancel, [assembled, tradeFeed, tradeHistory, tradeProduct, dispatchBanner]);

  useEffect(() => maybe(frame).mBind(watched => maybe(body).map(content => {
    const watcher = new ResizeObserver(() => measured(watched, content, dispatch));
    watcher.observe(watched);
    watcher.observe(content);
    return () => watcher.disconnect();
  })).orElse(() => undefined), [frame, body]);

  const stood = is(frame);

  return <>
    {has(frameMarkup) && <iframe className={classNames('table-frame', not(stood) && 'concealed')}
      title={title}
      style={has(height) ? {'--stage-block-size': `${height}px`} : undefined}
      onLoad={({currentTarget}) => bodyOf(currentTarget).map(content => {
        dispatch(tableFrameChange.loaded(currentTarget, content));
        measured(currentTarget, content, dispatch);
      })}
      srcDoc={frameMarkup}/>}
    {not(stood) && children}
  </>;
};
