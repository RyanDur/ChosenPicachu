import {FC, useId} from 'react';
import {useGallery} from '@pages/Gallery/wall';
import {limits} from '@pages/Gallery/limits';
import {enterKey} from './enterKey';
import {numberEntry} from './numberEntry';
import {pageField} from './pageField';
import {useFieldDeparture} from './useFieldDeparture';
import {useGalleryAddress} from './useGalleryAddress';

export const PageRow: FC = () => {
  const {'gallery-page': page, 'gallery-size': size, pages} = useGallery();
  const whenLeft = useFieldDeparture();
  const address = useGalleryAddress();
  const fieldId = useId();
  const shown = pages.withinEnd(page, size);
  const goTo = (to: number) => address.chooseFromTop({'gallery-page': to});

  return <>
    <label className="settings-label field bold" htmlFor={fieldId}>Page</label>
    <input type="number" id={fieldId} name={pageField.name} min={limits.firstPage}
      max={pages.lastFor(size)}
      required enterKeyHint="go" className="settings-field bare card borderless" defaultValue={shown}
      onKeyDown={enterKey.sends(numberEntry.sending(page, goTo)(numberEntry.reportsValidity))}
      onBlur={whenLeft(numberEntry.sending(shown, goTo)(numberEntry.refusedGoesBackTo(shown)))}/>
  </>;
};
