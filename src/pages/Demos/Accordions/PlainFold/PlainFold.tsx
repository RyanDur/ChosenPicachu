import {FC, useEffect, useReducer} from 'react';
import {asyncResult, has, maybe} from '@ryandur/sand';
import {bannerChange, useBannerDispatch} from '@banners';
import {plainFoldState} from './plainFoldState';
import {PlainFoldChange, plainFoldChange} from './plainFoldChange';
import './PlainFold.css';

const measured = (body: HTMLElement, dispatch: (change: PlainFoldChange) => void): void => {
  const height = Math.ceil(body.getBoundingClientRect().height);
  if (height > 0) {
    dispatch(plainFoldChange.grown({height}));
  }
};

export const PlainFold: FC = () => {
  const dispatchBanner = useBannerDispatch();
  const [{foldMarkup, body, height}, dispatch] = useReducer(plainFoldState.reduce, plainFoldState.initial);

  useEffect(() => asyncResult(import('./foldAssembly'))
    .onSuccess(({foldAssembly}) => dispatch(plainFoldChange.assembled({foldMarkup: foldAssembly.markup()})))
    .onFailure(() => dispatchBanner(bannerChange.raised('the plain fold could not be assembled')))
    .cancel, [dispatchBanner]);

  useEffect(() => maybe(body).map(watched => {
    const watcher = new ResizeObserver(() => measured(watched, dispatch));
    watcher.observe(watched);
    return () => watcher.disconnect();
  }).orElse(() => undefined), [body]);

  return <iframe className="plain-fold" title="The fold’s own page"
    style={has(height) ? {'--stage-block-size': `${height}px`} : undefined}
    onLoad={event => maybe(event.currentTarget.contentDocument).mBind(({body}) => maybe(body)).map(loaded => {
      dispatch(plainFoldChange.loaded({body: loaded}));
      measured(loaded, dispatch);
    })}
    srcDoc={foldMarkup}/>;
};
