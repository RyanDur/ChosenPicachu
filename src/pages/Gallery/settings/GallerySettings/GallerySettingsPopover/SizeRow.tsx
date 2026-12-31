import {FC, useId} from 'react';
import {useGallery} from '@pages/Gallery/wall';
import {pages} from '@pages/Gallery/pages';
import {limits} from '@pages/Gallery/limits';
import {enterKey} from './enterKey';
import {numberEntry} from './numberEntry';
import {pageField} from './pageField';
import {useFieldDeparture} from './useFieldDeparture';
import {useGalleryAddress} from './useGalleryAddress';

export const SizeRow: FC = () => {
  const {'gallery-page': page, 'gallery-size': size, pagination} = useGallery();
  const whenLeft = useFieldDeparture();
  const address = useGalleryAddress();
  const fieldId = useId();
  const sending = (accepted: (field: HTMLInputElement) => boolean) => (input: HTMLInputElement): void =>
    numberEntry.sending(size, perPage => {
      const pageSent = pages.withinEnd(page, perPage, pagination);
      address.chooseFromTop({'gallery-size': perPage, 'gallery-page': pageSent});
      pageField.shows(input, pageSent);
    })(accepted)(input);

  return <>
    <label className="settings-label field bold" htmlFor={fieldId}>Per page</label>
    <input type="number" id={fieldId} min={limits.fewestPerPage} max={limits.mostPerPage} required enterKeyHint="go"
      className="settings-field bare card borderless" defaultValue={size}
      onKeyDown={enterKey.sends(sending(numberEntry.reportsValidity))}
      onBlur={whenLeft(sending(numberEntry.refusedGoesBackTo(size)))}/>
  </>;
};
