import {FC, SubmitEvent, useContext, useId} from 'react';
import {has, maybe} from '@ryandur/sand';
import {GalleryLinks} from '@pages/Gallery/galleryLinks';
import {classes, PropsWithClassName} from '@components';
import {useGallery} from '@pages/Gallery/Context';
import {useSuggestions} from './useSuggestions';
import {opening} from '@pages/Gallery/opening';
import {useFollowsTheAddress} from '@pages/Gallery/useFollowsTheAddress';
import {useOnTheGallery} from '@pages/Gallery/useOnTheGallery';
import './Search.css';
import searchIcon from '../../../assets/icons/search.svg?url';
import resetIcon from '../../../assets/icons/reset.svg?url';

const wordsIn = (form: HTMLFormElement): string => {
  const words = new FormData(form).get('gallery-search');
  return typeof words === 'string' ? words : '';
};

export const Search: FC<PropsWithClassName> = ({className}) => {
  const {gallery} = useContext(GalleryLinks);
  const {'gallery-tab': museum, 'gallery-search': search, keep, without} = useGallery();
  const {suggestions, typed, cleared} = useSuggestions(museum);
  const searched = maybe(search).orElse('');
  const query = useId();
  const options = useId();
  const onTheGallery = useOnTheGallery();

  const submitted = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const words = wordsIn(event.currentTarget);
    if (words === searched && (onTheGallery || words === '')) return;
    if (words === '') without(['gallery-search', 'gallery-page'], {to: gallery});
    else keep({'gallery-search': words, 'gallery-page': opening.page}, {to: gallery});
  };

  const reset = () => {
    cleared();
    if (has(search)) without(['gallery-search', 'gallery-page']);
  };

  return <search className={classes.of('search', 'backdrop', className)}>
    <form className="search-form" onSubmit={submitted}>
      <label className="query-label field next-approached ellipsis bold" htmlFor={query}>Search</label>
      <input type="search" name="gallery-search" autoComplete="off" list={options} id={query}
        ref={useFollowsTheAddress(searched)} defaultValue={searched}
        className="query bare card borderless"
        onInput={event => typed(event.currentTarget.value)}/>
      <button className="reset-query button icon-button borderless field attentive reachable" type="reset"
        aria-label="reset search" onClick={reset}><img className="icon" src={resetIcon} width="24" height="24" alt=""/></button>
      <button className="submit-query button icon-button borderless field attentive reachable" type="submit"
        aria-label="submit search"><img className="icon" src={searchIcon} width="24" height="24" alt=""/></button>
      <datalist id={options} className="field">
        {suggestions.map(suggestion =>
          <option value={suggestion} key={suggestion}>{suggestion}</option>)}
      </datalist>
    </form>
  </search>;
};
