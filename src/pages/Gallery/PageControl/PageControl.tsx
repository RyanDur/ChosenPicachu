import {SubmitEvent, useId, useReducer} from 'react';
import {maybe} from '@ryandur/sand';
import {useGallery} from '@pages/Gallery/Context';
import {keptForm} from '@pages/Gallery/keptForm';
import {pages} from '@pages/Gallery/pages';
import {limits} from '@pages/Gallery/limits';
import {pageSends} from './pageSends';
import './PageControl.css';

export const PageControl = () => {
  const {pagination, 'gallery-page': page, 'gallery-size': size, keep} = useGallery();
  const goTo = useId();
  const perPage = useId();
  const formKey = keptForm.useKey('pages');

  const [sends, change] = useReducer(pageSends.reduce, pageSends.initial);
  const sentHere = pageSends.sendsFrom(sends.last, formKey);
  const pageShown = pages.shown(page, pagination);
  const drawnFor = sentHere.map(({unchanged}) => `${formKey} ${pageShown} ${size} ${unchanged}`).orElse(formKey);
  const sentFrom = sentHere.map(({from}) => from).orElse('elsewhere');

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const typed = new FormData(event.currentTarget);
    const sizeChosen = pageSends.numberIn(maybe(typed.get('gallery-size'))).orElse(size);
    const pageSent = pages.withinTheEnd(pageSends.numberIn(maybe(typed.get('gallery-page'))).orElse(page), sizeChosen, pagination);
    change(pageSends.sent({form: formKey, changesTheAddress: pageSent !== pageShown || sizeChosen !== size}));
    keep({'gallery-page': pageSent, 'gallery-size': sizeChosen},
      {preventScrollReset: false, state: keptForm.across('pages', formKey)});
  };

  return <form key={drawnFor} onSubmit={onSubmit} className="page-control backdrop">
    <label className="go-to-label control-label field next-approached bold" htmlFor={goTo}>Page</label>
    <input type="number"
      id={goTo}
      defaultValue={pageShown}
      autoFocus={sentFrom === 'page'}
      onFocus={() => change(pageSends.focused({control: 'page'}))}
      onBlur={() => change(pageSends.left())}
      min={limits.firstPage}
      max={limits.largestExactPage}
      name="gallery-page"
      className="go-to control borderless focus-ringed"/>
    <label className="per-page-label control-label field next-approached bold" htmlFor={perPage}>Per page</label>
    <input type="number"
      defaultValue={size}
      autoFocus={sentFrom === 'size'}
      onFocus={() => change(pageSends.focused({control: 'size'}))}
      onBlur={() => change(pageSends.left())}
      className="per-page control borderless focus-ringed"
      min={limits.fewestPerPage}
      max={limits.mostPerPage}
      id={perPage}
      name="gallery-size"/>
    <button type="submit" autoFocus={sentFrom === 'go'}
      onFocus={() => change(pageSends.focused({control: 'go'}))}
      onBlur={() => change(pageSends.left())}
      className="submit-page control borderless field bold square-cornered attentive">Go
    </button>
  </form>;
};
