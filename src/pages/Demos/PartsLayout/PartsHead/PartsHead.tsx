import {FC, PropsWithChildren} from 'react';
import {not} from '@ryandur/sand';
import {classes, useHydration} from '@components';
import {useControls} from '../../readerSettings/useControls';
import {PartsCount} from './PartsCount';
import {partsListId} from '../partsListId';
import '../../PartsLayout.css';

export const PartsHead: FC<PropsWithChildren> = ({children}) => {
  const {parts, change} = useControls();
  const shown = parts === 'shown';
  const hydrated = useHydration();
  const showOrHide = (): void => change({parts: shown ? 'hidden' : 'shown'});
  return <header className={classes.of('parts-head dial-underlined', not(shown) && 'parts-away field')}>
    <PartsCount/>
    {children}
    {/* Safari's plain Tab skips a button with no tabindex written, as the Tables part on focus teaches. */}
    <button type="button" tabIndex={0}
      className="parts-fold caption attentive field hairline-outline reachable smoked-while-disabled"
      disabled={not(hydrated)}
      aria-expanded={shown}
      aria-controls={partsListId}
      onClick={showOrHide}>{shown ? 'Hide parts' : 'Show parts'}</button>
  </header>;
};
