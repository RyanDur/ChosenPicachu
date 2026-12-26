import {SubmitEvent, useId} from 'react';
import {Maybe, maybe, not, nothing, some} from '@ryandur/sand';
import {useGallery} from '@pages/Gallery/Context';
import {keptForm} from '@pages/Gallery/keptForm';
import {useFormKey} from '@pages/Gallery/useFormKey';
import {pages} from '@pages/Gallery/pages';
import {numberField} from '@pages/Gallery/numberField';
import {limits} from '@pages/Gallery/limits';
import './PageControl.css';

const inputNamed = (form: HTMLFormElement, name: string): Maybe<HTMLInputElement> =>
  maybe(form.elements.namedItem(name)).mBind(field => field instanceof HTMLInputElement ? some(field) : nothing());

const numberSent = (sent: FormData, name: string): Maybe<number> => maybe(sent.get(name))
  .mBind(typed => typeof typed === 'string' && typed.trim() !== '' ? some(Number(typed)) : nothing())
  .mBind(number => maybe(number, read => not(Number.isNaN(read))));

export const PageControl = () => {
  const {pagination, 'gallery-page': page, 'gallery-size': size, keep} = useGallery();
  const goTo = useId();
  const perPage = useId();
  const formKey = useFormKey('pages');

  const pageShown = pages.withinTheEnd(page, size, pagination);

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const sent = new FormData(event.currentTarget);
    const sizeChosen = numberSent(sent, 'gallery-size').orElse(size);
    const pageSent = pages.withinTheEnd(numberSent(sent, 'gallery-page').orElse(page), sizeChosen, pagination);
    inputNamed(event.currentTarget, 'gallery-page').map(field => numberField.shows(field, pageSent));
    inputNamed(event.currentTarget, 'gallery-size').map(field => numberField.shows(field, sizeChosen));
    keep({'gallery-page': pageSent, 'gallery-size': sizeChosen},
      {preventScrollReset: false, state: keptForm.across('pages', formKey)});
  };

  return <form key={formKey} onSubmit={onSubmit} className="page-control backdrop">
    <label className="go-to-label control-label field next-approached bold" htmlFor={goTo}>Page</label>
    <input type="number"
      id={goTo}
      defaultValue={pageShown}
      min={limits.firstPage}
      max={limits.largestExactPage}
      name="gallery-page"
      className="go-to control borderless focus-ringed"/>
    <label className="per-page-label control-label field next-approached bold" htmlFor={perPage}>Per page</label>
    <input type="number"
      defaultValue={size}
      className="per-page control borderless focus-ringed"
      min={limits.fewestPerPage}
      max={limits.mostPerPage}
      id={perPage}
      name="gallery-size"/>
    <button type="submit" className="submit-page control borderless field bold square-cornered attentive">Go
    </button>
  </form>;
};
