import {FC} from 'react';
import {has} from '@ryandur/sand';
import {ResultLine} from '@pages/Demos/Exhibit';
import {useChosenBanner} from '../useChosenBanner';

export const EntranceNote: FC = () => {
  const {from, goes} = useChosenBanner();
  return has(from) && <ResultLine label="Where it comes from:">a closed banner is not drawn at all, so it has no place
    to slide from. translate gives it one outside the window: 100vh is the window’s height and 100vw is its width.
    @starting-style says where an arriving banner starts, since it has no earlier style to start
    from. {has(goes) ? 'The panel stays in the top layer and never slides. Each item slides in and '
      + 'out on its own.' : 'Leaving, it would drop out of the top layer at once, so transition-property holds '
      + 'display and overlay, with allow-discrete, until the slide out ends, where the browser supports overlay.'}
  </ResultLine>;
};
