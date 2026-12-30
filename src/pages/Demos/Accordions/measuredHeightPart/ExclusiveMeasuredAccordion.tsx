import {FC, useId, useReducer} from 'react';
import {classes} from '@components';
import {AccordionProps} from '../folds';
import {MeasuredPanel} from './MeasuredPanel';
import {foldChange} from './foldChange';
import {foldRules} from './foldRules';
import {OpenFoldsContext} from './openFoldsContext';
import '../Accordions.css';
import '../HandBuiltFoldMotion.css';

export const ExclusiveMeasuredAccordion: FC<AccordionProps> = ({
  className,
  folds
}) => {
  const accordionId = useId();
  const barOf = (at: number): string => `${accordionId}-fold-${at}-radio-label`;
  const [open, dispatch] = useReducer(foldRules.oneAtATime, []);
  return <OpenFoldsContext.Provider value={open}>
    <section className={classes.of('exclusive-accordion', className)}>
      <fieldset>
        <legend className="off-screen">folds</legend>
        <ul className="accordion">
          <li className="fold close" onChange={() => dispatch(foldChange.allClosed())}>
            <input id={`${accordionId}-close-radio`} defaultChecked={true} className="info-toggle off-screen" type="radio"
              name={accordionId}/>
            <label className="info-label inverse-filled field-outlined attentive prior-approached reachable"
              htmlFor={`${accordionId}-close-radio`}>Close</label>
          </li>
          {folds.map(({heading, story}, at) =>
            <li className="fold" key={heading} onChange={() => dispatch(foldChange.opened({bar: barOf(at)}))}>
              <input id={`${accordionId}-fold-${at}-radio`} className="info-toggle off-screen" type="radio"
                name={accordionId}/>
              <label id={barOf(at)}
                className="info-label opening-arrow inverse-filled field-outlined attentive prior-approached corner-after"
                htmlFor={`${accordionId}-fold-${at}-radio`}>{heading}</label>
              <MeasuredPanel namedBy={barOf(at)}>
                <p className="info-paragraph">{story}</p>
              </MeasuredPanel>
            </li>)}
        </ul>
      </fieldset>
    </section>
  </OpenFoldsContext.Provider>;
};
