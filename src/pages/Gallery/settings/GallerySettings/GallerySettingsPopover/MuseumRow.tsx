import {ChangeEvent, FC, useId} from 'react';
import {has, maybe} from '@ryandur/sand';
import {useGallery} from '@pages/Gallery/wall';
import {museums, museumDecoder} from '@components/museums';
import {useMuseumsAvailability} from '@components/museums/availability';
import {openingChoices} from '@pages/Gallery/openingChoices';
import {pageField} from './pageField';
import {useGalleryAddress} from './useGalleryAddress';

export const MuseumRow: FC = () => {
  const {'gallery-tab': museum} = useGallery();
  const address = useGalleryAddress();
  const known = useMuseumsAvailability();
  const allOffered = museums.all.filter(listed => known[listed.museum] === 'open' || listed.museum === museum);
  const choice = useId();
  const chosen = ({currentTarget}: ChangeEvent<HTMLSelectElement>) =>
    maybe(museumDecoder.decode(currentTarget.value)).map(picked => {
      address.choose({'gallery-tab': picked, 'gallery-page': openingChoices.page});
      pageField.shows(currentTarget, openingChoices.page);
    });
  return <>
    <label className="settings-label museum-row field bold" htmlFor={choice}>Museum</label>
    <select id={choice} className="settings-field museum-row card ellipsis" value={maybe(museum).orElse('')}
      onChange={chosen}>
      {has(museum) || <option value="" disabled>Choose a museum</option>}
      {allOffered.map(offered => <option key={offered.museum} value={offered.museum}>{offered.display}</option>)}
    </select>
  </>;
};
