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

const measured = (body: HTMLElement, dispatch: (change: TableFrameChange) => void): void => {
  const height = Math.ceil(body.getBoundingClientRect().height);
  if (height > 0) {
    dispatch(tableFrameChange.grown(height));
  }
};

export const TableFrame: FC<PropsWithChildren> = ({children}) => {
  const {title, assembled} = useContext(TableFrameSource);
  const {tradeFeed, tradeHistory, tradeProduct} = useEnvironment();
  const dispatchBanner = useBannerDispatch();
  const [{frameMarkup, frame, height}, dispatch] = useReducer(tableFrame.reduce, tableFrame.initial);

  useEffect(() => assembled({tradeFeed, tradeHistory, tradeProduct})
    .onSuccess(frameMarkup => dispatch(tableFrameChange.assembled(frameMarkup)))
    .onFailure(() => dispatchBanner(bannerChange.raised('the table could not be assembled')))
    .cancel, [assembled, tradeFeed, tradeHistory, tradeProduct, dispatchBanner]);

  useEffect(() => maybe(frame).map(watched => {
    const watcher = new ResizeObserver(() => bodyOf(watched).map(body => measured(body, dispatch)));
    watcher.observe(watched);
    return () => watcher.disconnect();
  }).orElse(() => undefined), [frame]);

  const stood = is(frame);

  return <>
    {has(frameMarkup) && <iframe className={classNames('table-frame', not(stood) && 'concealed')}
      title={title}
      style={has(height) ? {'--stage-block-size': `${height}px`} : undefined}
      onLoad={event => {
        dispatch(tableFrameChange.loaded(event.currentTarget));
        bodyOf(event.currentTarget).map(body => measured(body, dispatch));
      }}
      srcDoc={frameMarkup}/>}
    {not(stood) && children}
  </>;
};
