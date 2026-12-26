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

const numberIn = (field: HTMLInputElement): Maybe<number> =>
  maybe(field.valueAsNumber, number => not(Number.isNaN(number)));

export const PageControl = () => {
  const {pagination, 'gallery-page': page, 'gallery-size': size, keep} = useGallery();
  const goTo = useId();
  const perPage = useId();
  const formKey = useFormKey('pages');

  const pageShown = pages.withinTheEnd(page, size, pagination);

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const pageField = inputNamed(event.currentTarget, 'gallery-page');
    const sizeField = inputNamed(event.currentTarget, 'gallery-size');
    const sizeChosen = sizeField.mBind(numberIn).orElse(size);
    const pageSent = pages.withinTheEnd(pageField.mBind(numberIn).orElse(page), sizeChosen, pagination);
    pageField.map(field => numberField.shows(field, pageSent));
    sizeField.map(field => numberField.shows(field, sizeChosen));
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
