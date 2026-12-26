import {
  ChangeEvent, createContext, FC, FocusEvent, Fragment, KeyboardEvent, ToggleEvent, useContext, useId, useReducer
} from 'react';
import {has, maybe, not, nothing, some} from '@ryandur/sand';
import {usePageFocus} from '@page';
import {usePopoverClosing} from '@page/popoverClosing';
import {useGallery, useKnownDoors} from '@pages/Gallery/Context';
import {museums, sourceParam} from '@pages/Gallery/museums';
import {useSuggestions} from '@pages/Gallery/Search';
import {opening} from '@pages/Gallery/opening';
import {pages} from '@pages/Gallery/pages';
import {numberField} from '@pages/Gallery/numberField';
import {useOnTheGallery} from '@pages/Gallery/useOnTheGallery';
import {limits} from '@pages/Gallery/limits';
import {settingsFields} from './settingsFields';
import {useGalleryAddress} from './useGalleryAddress';

// WebKit ends a composition before the keydown of the Enter that confirms it,
// so only that keydown's keyCode, 229, marks it
const confirmsAComposition = ({nativeEvent, keyCode}: KeyboardEvent<HTMLInputElement>): boolean =>
  nativeEvent.isComposing || keyCode === 229;

const whenEntered = (send: (field: HTMLInputElement) => void) => (event: KeyboardEvent<HTMLInputElement>) => {
  if (event.key === 'Enter' && not(confirmsAComposition(event))) send(event.currentTarget);
};

const SettingsAreLeaving = createContext(false);

// A browser blurs the focused field when the whole window loses focus, as when a phone reader switches apps, and when
// the settings hide on Back or past a phone, which give the focus back to their button
const useLeftForThePage = () => {
  const pageHasFocus = usePageFocus();
  const leaving = useContext(SettingsAreLeaving);
  return (send: (field: HTMLInputElement) => void) => (event: FocusEvent<HTMLInputElement>) => {
    if (pageHasFocus() && not(leaving)) send(event.currentTarget);
  };
};

// the rows share no form, so a send that moves the page writes the Page field through the popover's own list of fields:
// react-dom leaves the default of a field the reader typed in as it was
const showsThePage = (sentFrom: HTMLElement, page: number): void => {
  maybe(sentFrom.closest('fieldset'))
    .mBind(({elements}) => maybe(elements.namedItem('gallery-page')))
    .mBind(field => field instanceof HTMLInputElement ? some(field) : nothing())
    .map(field => numberField.shows(field, page));
};

const refusedSaysWhy = (field: HTMLInputElement): boolean => field.reportValidity();

const refusedGoesBackTo = (shown: number) => (field: HTMLInputElement): boolean => {
  if (field.checkValidity()) return true;
  numberField.shows(field, shown);
  return false;
};

const MuseumRow: FC = () => {
  const {'gallery-tab': museum} = useGallery();
  const address = useGalleryAddress();
  const known = useKnownDoors();
  const offered = museums.all.filter(({param}) => known[param] === 'open' || param === museum);
  const choice = useId();
  const chosen = ({currentTarget}: ChangeEvent<HTMLSelectElement>) =>
    maybe(sourceParam.decode(currentTarget.value)).map(picked => {
      address.choose({'gallery-tab': picked, 'gallery-page': opening.page});
      showsThePage(currentTarget, opening.page);
    });
  return <>
    <label className="settings-label field bold" htmlFor={choice}>Museum</label>
    <select id={choice} className="settings-field card ellipsis" value={maybe(museum).orElse('')}
      onChange={chosen}>
      {has(museum) || <option value="" disabled>Choose a museum</option>}
      {offered.map(({display, param}) => <option key={param} value={param}>{display}</option>)}
    </select>
  </>;
};

const SearchRow: FC = () => {
  const {'gallery-tab': museum, 'gallery-search': search} = useGallery();
  const leftForThePage = useLeftForThePage();
  const address = useGalleryAddress();
  const searched = maybe(search).orElse('');
  const onTheGallery = useOnTheGallery();
  const {suggestions, typed: suggestFor} = useSuggestions(museum);
  const fieldId = useId();
  const options = useId();

  const sent = (input: HTMLInputElement) => {
    if (input.value === '') address.leaveOut(['gallery-search', 'gallery-page']);
    else address.choose({'gallery-search': input.value, 'gallery-page': opening.page});
    showsThePage(input, opening.page);
  };

  const searchedFor = (input: HTMLInputElement) => {
    if (input.value === searched && onTheGallery) return;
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
      onKeyDown={whenEntered(searchedFor)} onBlur={leftForThePage(leave)}/>
    <datalist id={options}>
      {suggestions.map(suggestion => <option value={suggestion} key={suggestion}>{suggestion}</option>)}
    </datalist>
  </>;
};

const scrolledToTheTop = {preventScrollReset: false};

const sendingNumber = (current: number, send: (value: number) => void) =>
  (accepted: (field: HTMLInputElement) => boolean) => (input: HTMLInputElement): void => {
    if (input.valueAsNumber === current || not(accepted(input))) return;
    send(input.valueAsNumber);
    numberField.shows(input, input.valueAsNumber);
  };

const SizeRow: FC = () => {
  const {'gallery-page': page, 'gallery-size': size, pagination} = useGallery();
  const leftForThePage = useLeftForThePage();
  const address = useGalleryAddress();
  const fieldId = useId();
  const sending = (accepted: (field: HTMLInputElement) => boolean) => (input: HTMLInputElement): void =>
    sendingNumber(size, perPage => {
      const pageSent = pages.withinTheEnd(page, perPage, pagination);
      address.choose({'gallery-size': perPage, 'gallery-page': pageSent}, scrolledToTheTop);
      showsThePage(input, pageSent);
    })(accepted)(input);

  return <>
    <label className="settings-label field bold" htmlFor={fieldId}>Per page</label>
    <input type="number" id={fieldId} min={limits.fewestPerPage} max={limits.mostPerPage} required enterKeyHint="go"
      className="settings-field bare card borderless" defaultValue={size}
      onKeyDown={whenEntered(sending(refusedSaysWhy))}
      onBlur={leftForThePage(sending(refusedGoesBackTo(size)))}/>
  </>;
};

const PageRow: FC = () => {
  const {'gallery-page': page, 'gallery-size': size, pagination} = useGallery();
  const leftForThePage = useLeftForThePage();
  const address = useGalleryAddress();
  const fieldId = useId();
  const shown = pages.withinTheEnd(page, size, pagination);
  const goTo = (to: number) => address.choose({'gallery-page': to}, scrolledToTheTop);

  return <>
    <label className="settings-label field bold" htmlFor={fieldId}>Page</label>
    <input type="number" id={fieldId} name="gallery-page" min={limits.firstPage}
      max={pages.lastFor(size, pagination)}
      required enterKeyHint="go" className="settings-field bare card borderless" defaultValue={shown}
      onKeyDown={whenEntered(sendingNumber(page, goTo)(refusedSaysWhy))}
      onBlur={leftForThePage(sendingNumber(shown, goTo)(refusedGoesBackTo(shown)))}/>
  </>;
};

export const GallerySettingsPopover: FC<{readonly id: string}> = ({id}) => {
  const [drawn, dispatch] = useReducer(settingsFields.reduce, settingsFields.initial);
  const closing = usePopoverClosing({
    pastAPhone: true,
    leavesBehind: () => dispatch(settingsFields.leftBehind())
  });
  const fillsFromTheAddress = (event: ToggleEvent<HTMLElement>): void => {
    closing.onBeforeToggle(event);
    if (event.newState === 'open') dispatch(settingsFields.opened());
  };
  return <fieldset id={id} ref={closing.ref} popover="auto"
    className="gallery-settings-popover phone-popover backdrop veiled" onBeforeToggle={fillsFromTheAddress}>
    <legend className="off-screen">gallery settings</legend>
    <SettingsAreLeaving.Provider value={closing.isLeaving}>
      <Fragment key={drawn}>
        <MuseumRow/>
        <SearchRow/>
        <SizeRow/>
        <PageRow/>
      </Fragment>
    </SettingsAreLeaving.Provider>
  </fieldset>;
};
