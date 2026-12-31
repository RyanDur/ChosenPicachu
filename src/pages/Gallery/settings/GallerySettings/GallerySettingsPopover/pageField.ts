import {maybe, nothing, some} from '@ryandur/sand';
import {numberField} from '@pages/Gallery/settings/fieldValues';

const name = 'gallery-page';

// the rows share no form, so a send that moves the page writes the Page field through the popover's own list of fields:
// react-dom leaves the default of a field the reader typed in as it was
const shows = (sentFrom: HTMLElement, page: number): void => {
  maybe(sentFrom.closest('fieldset'))
    .mBind(({elements}) => maybe(elements.namedItem(name)))
    .mBind(field => field instanceof HTMLInputElement ? some(field) : nothing())
    .map(field => numberField.shows(field, page));
};

export const pageField = {name, shows};
