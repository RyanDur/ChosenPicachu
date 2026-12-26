import {SubmitEvent, useId} from 'react';
import {useGallery} from '@pages/Gallery/Context';
import {useMoves} from '@pages/Gallery/useMoves';
import {pages} from '@pages/Gallery/pages';
import {limits} from '@pages/Gallery/limits';
import {formNumber} from './formNumber';
import {pageSends, usePageSends} from './sends';
import './PageControl.css';

export const PageControl = () => {
  const {pagination, 'gallery-page': page, 'gallery-size': size, keep} = useGallery();
  const goTo = useId();
  const perPage = useId();
  const moves = useMoves();
  const {sends, dispatch} = usePageSends();

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const typed = new FormData(event.currentTarget);
    const sizeChosen = formNumber.read(typed, 'gallery-size').orElse(size);
    const pageSent = pages.withinTheEnd(formNumber.read(typed, 'gallery-page').orElse(page), sizeChosen, pagination);
    dispatch(pageSends.sent({move: moves}));
    keep({'gallery-page': pageSent, 'gallery-size': sizeChosen}, {preventScrollReset: false});
  };

  return <form key={moves} onSubmit={onSubmit} className="page-control backdrop">
    <label className="go-to-label control-label field next-approached bold" htmlFor={goTo}>Page</label>
    <input type="number"
      id={goTo}
      defaultValue={pages.shown(page, size, pagination)}
      autoFocus={pageSends.refocuses(sends, 'page', moves)}
      onFocus={() => dispatch(pageSends.focused({control: 'page'}))}
      onBlur={() => dispatch(pageSends.left())}
      min={limits.firstPage}
      max={limits.largestExactPage}
      name="gallery-page"
      className="go-to control borderless focus-ringed"/>
    <label className="per-page-label control-label field next-approached bold" htmlFor={perPage}>Per page</label>
    <input type="number"
      defaultValue={size}
      autoFocus={pageSends.refocuses(sends, 'size', moves)}
      onFocus={() => dispatch(pageSends.focused({control: 'size'}))}
      onBlur={() => dispatch(pageSends.left())}
      className="per-page control borderless focus-ringed"
      min={limits.fewestPerPage}
      max={limits.mostPerPage}
      id={perPage}
      name="gallery-size"/>
    <button type="submit" autoFocus={pageSends.refocuses(sends, 'go', moves)}
      onFocus={() => dispatch(pageSends.focused({control: 'go'}))}
      onBlur={() => dispatch(pageSends.left())}
      className="submit-page control borderless field bold square-cornered attentive">Go
    </button>
  </form>;
};
