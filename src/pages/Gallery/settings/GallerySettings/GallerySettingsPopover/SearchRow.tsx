import {FC, useId} from 'react';
import {maybe} from '@ryandur/sand';
import {useGallery} from '@pages/Gallery/wall';
import {useSuggestions} from '@pages/Gallery/settings/Search';
import {openingChoices} from '@pages/Gallery/openingChoices';
import {useGalleryPresence} from '@pages/Gallery/galleryLinks';
import {enterKey} from './enterKey';
import {pageField} from './pageField';
import {useFieldDeparture} from './useFieldDeparture';
import {useGalleryAddress} from './useGalleryAddress';

export const SearchRow: FC = () => {
  const {'gallery-tab': museum, 'gallery-search': search} = useGallery();
  const whenLeft = useFieldDeparture();
  const address = useGalleryAddress();
  const searched = maybe(search).orElse('');
  const isOnGallery = useGalleryPresence();
  const {suggestions, typed: suggestFor} = useSuggestions(museum);
  const fieldId = useId();
  const options = useId();

  const sent = (input: HTMLInputElement) => {
    if (input.value === '') address.leaveOut(['gallery-search', 'gallery-page']);
    else address.choose({'gallery-search': input.value, 'gallery-page': openingChoices.page});
    pageField.shows(input, openingChoices.page);
  };

  const searchedFor = (input: HTMLInputElement) => {
    if (input.value === searched && isOnGallery) return;
    sent(input);
  };

  const leave = (input: HTMLInputElement) => {
    if (input.value === '') input.value = searched;
    else if (input.value !== searched) sent(input);
  };

  return <>
    <label className="settings-label field bold" htmlFor={fieldId}>Search</label>
    <input type="search" id={fieldId} list={options} autoComplete="off" enterKeyHint="search"
      className="settings-field bare card borderless" defaultValue={searched}
      onInput={event => suggestFor(event.currentTarget.value)}
      onKeyDown={enterKey.sends(searchedFor)} onBlur={whenLeft(leave)}/>
    <datalist id={options}>
      {suggestions.map(suggestion => <option value={suggestion} key={suggestion}>{suggestion}</option>)}
    </datalist>
  </>;
};
