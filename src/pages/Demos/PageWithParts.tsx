import {FC, PropsWithChildren, useContext, useId} from 'react';
import {not} from '@ryandur/sand';
import {classes, useHydrated} from '@components';
import {ChartDial, useControls} from './Controls';
import {OffersAChart} from './OffersAChart';
import {PartsCount} from './PartsCount';
import {PartsList} from './PartsList';
import './PartsIndex.css';
import './PageWithParts.css';

const chartQuestion = 'The chart this tutorial builds';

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
      {offersAChart && not(shown) && <fieldset className="chart-dial">
        <legend className="off-screen">{chartQuestion}</legend>
        <ChartDial/>
      </fieldset>}
      {/* Safari's plain Tab skips a button with no tabindex written, as the Tables part on focus teaches. */}
      <button type="button" tabIndex={0}
        className="parts-fold caption attentive field hairline-outline reachable smoked-while-disabled"
        disabled={not(hydrated)}
        aria-expanded={shown}
        aria-controls={listId}
        onClick={showOrHide}>{shown ? 'Hide parts' : 'Show parts'}</button>
    </header>
    <section className="parts-panel">
      {offersAChart && shown && <fieldset className="chart-dial">
        <legend className="drawn-legend">{chartQuestion}</legend>
        <ChartDial/>
      </fieldset>}
      <nav id={listId} aria-label="Parts" className="parts-index"><PartsList/></nav>
    </section>
    <section className="beside-the-parts">{children}</section>
  </>;
};
