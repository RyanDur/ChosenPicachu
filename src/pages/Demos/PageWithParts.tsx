import {FC, PropsWithChildren, useContext, useId} from 'react';
import {not} from '@ryandur/sand';
import {classNames, useHydrated} from '@components';
import {LegendDrawn} from '@components/PillGlider';
import {ChartDial, useControls} from './Controls';
import {OffersAChart} from './OffersAChart';
import {PartsCount} from './PartsCount';
import {PartsIndex} from './PartsIndex';
import {PartsList} from './PartsList';
import './PageWithParts.css';

export const PageWithParts: FC<PropsWithChildren> = ({children}) => {
  const listId = `parts${useId()}`;
  const {parts, change} = useControls();
  const shown = parts === 'shown';
  const hydrated = useHydrated();
  const offersAChart = useContext(OffersAChart);
  const showOrHide = (): void => change({parts: shown ? 'hidden' : 'shown'});
  return <>
    <header className={classNames('parts-head', not(shown) && 'field', not(shown) && offersAChart && 'ink-underline',
      not(shown) && 'parts-away')}>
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
      {offersAChart && shown && <LegendDrawn.Provider value={true}><ChartDial/></LegendDrawn.Provider>}
      <nav aria-label="Parts"><PartsIndex id={listId}><PartsList/></PartsIndex></nav>
    </section>
    <section className="beside-the-parts">{children}</section>
  </>;
};
