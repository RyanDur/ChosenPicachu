import {SubmitEvent, useId, useState} from 'react';
import {useGallery} from '@pages/Gallery/Context';
import {keptForm} from '@pages/Gallery/keptForm';
import {pages} from '@pages/Gallery/pages';
import {limits} from '@pages/Gallery/limits';
import {formNumber} from './formNumber';
import {Focus, pageSends, usePageSends} from './sends';
import './PageControl.css';

export const PageControl = () => {
  const {pagination, 'gallery-page': page, 'gallery-size': size, keep} = useGallery();
  const goTo = useId();
  const perPage = useId();
  const formKey = keptForm.useKey('pages');

  const [focus, focusOn] = useState<Focus>('elsewhere');
  const {last, dispatch} = usePageSends();
  const sentHere = pageSends.sentFrom(last, formKey);
  const drawnFor = sentHere.map(({count}) => `${formKey} ${count}`).orElse(formKey);
  const shown = sentHere.map(({page: pageSent, size: sizeSent}) => ({page: pageSent, size: sizeSent}))
    .orElse({page: pages.shown(page, pagination), size});
  const refocused = sentHere.map(({from}) => from).orElse('elsewhere');

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const typed = new FormData(event.currentTarget);
    const sizeChosen = formNumber.read(typed, 'gallery-size').orElse(size);
    const pageSent = pages.withinTheEnd(formNumber.read(typed, 'gallery-page').orElse(page), sizeChosen, pagination);
    dispatch(pageSends.sent({form: formKey, page: pageSent, size: sizeChosen, from: focus}));
    keep({'gallery-page': pageSent, 'gallery-size': sizeChosen},
      {preventScrollReset: false, state: keptForm.across('pages', formKey)});
  };

  return <form key={drawnFor} onSubmit={onSubmit} className="page-control backdrop">
    <label className="go-to-label control-label field next-approached bold" htmlFor={goTo}>Page</label>
    <input type="number"
      id={goTo}
      defaultValue={shown.page}
      autoFocus={refocused === 'page'}
      onFocus={() => focusOn('page')}
      onBlur={() => focusOn('elsewhere')}
      min={limits.firstPage}
      max={limits.largestExactPage}
      name="gallery-page"
      className="go-to control borderless focus-ringed"/>
    <label className="per-page-label control-label field next-approached bold" htmlFor={perPage}>Per page</label>
    <input type="number"
      defaultValue={shown.size}
      autoFocus={refocused === 'size'}
      onFocus={() => focusOn('size')}
      onBlur={() => focusOn('elsewhere')}
      className="per-page control borderless focus-ringed"
      min={limits.fewestPerPage}
      max={limits.mostPerPage}
      id={perPage}
      name="gallery-size"/>
    <button type="submit" autoFocus={refocused === 'go'}
      onFocus={() => focusOn('go')}
      onBlur={() => focusOn('elsewhere')}
      className="submit-page control borderless field bold square-cornered attentive">Go
    </button>
  </form>;
};
