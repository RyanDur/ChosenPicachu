import {FC, PropsWithChildren, useContext, useId} from 'react';
import {not} from '@ryandur/sand';
import {classes, useHydrated} from '@components';
import {LegendLook} from '@components/PillGlider';
import {ChartDial, useControls} from './Controls';
import {OffersAChart} from './OffersAChart';
import {PartsCount} from './PartsCount';
import {PartsList} from './PartsList';
import './PartsIndex.css';
import './PageWithParts.css';

export const PageWithParts: FC<PropsWithChildren> = ({children}) => {
  const listId = `parts${useId()}`;
  const {parts, change} = useControls();
  const shown = parts === 'shown';
  const hydrated = useHydrated();
  const offersAChart = useContext(OffersAChart);
  const showOrHide = (): void => change({parts: shown ? 'hidden' : 'shown'});
  return <>
    <header className={classes.of('parts-head', not(shown) && 'parts-away field',
      not(shown) && offersAChart && 'ink-underline')}>
      <PartsCount/>
      {offersAChart && not(shown) && <ChartDial/>}
      {/* Safari's plain Tab skips a button with no tabindex written, as the Tables part on focus teaches. */}
      <button type="button" tabIndex={0}
        className="parts-fold caption attentive field hairline-outline reachable smoked-while-disabled"
        disabled={not(hydrated)}
        aria-expanded={shown}
        aria-controls={listId}
        onClick={showOrHide}>{shown ? 'Hide parts' : 'Show parts'}</button>
    </header>
    <section className="parts-panel">
      {offersAChart && shown && <LegendLook.Provider value="caption uppercase"><ChartDial/></LegendLook.Provider>}
      <nav aria-label="Parts"><section id={listId} className="parts-index"><PartsList/></section></nav>
    </section>
    <section className="beside-the-parts">{children}</section>
  </>;
};
