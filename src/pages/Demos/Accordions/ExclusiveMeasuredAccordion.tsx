import {FC, useReducer} from 'react';
import {classes} from '@components';
import {AccordionProps} from './accordion-props';
import {MeasuredPanel} from './MeasuredPanel';
import {foldChange} from './fold-change';
import {openFolds} from './open-folds';
import {OpenFolds} from './OpenFolds';
import './Accordions.css';
import './OldWayMotion.css';

const barOf = (at: number): string => `measured-fold-${at}-radio-label`;

export const ExclusiveMeasuredAccordion: FC<AccordionProps> = ({
  className,
  folds
}) => {
  const [open, dispatch] = useReducer(openFolds.oneAtATime, []);
  return <OpenFolds.Provider value={open}>
    <section className={classes.of('exclusive-accordion', className)}>
      <fieldset>
        <legend className="off-screen">folds</legend>
        <ul className="accordion">
          <li className="fold close" onChange={() => dispatch(foldChange.allClosed())}>
            <input id="measured-close-radio" defaultChecked={true} className="info-toggle off-screen" type="radio"
              name="measured-group"/>
            <label className="info-label inverse-filled field-outlined attentive prior-approached reachable"
              htmlFor="measured-close-radio">Close</label>
          </li>
          {folds.map(({heading, story}, at) =>
            <li className="fold" key={heading} onChange={() => dispatch(foldChange.opened({bar: barOf(at)}))}>
              <input id={`measured-fold-${at}-radio`} className="info-toggle off-screen" type="radio"
                name="measured-group"/>
              <label id={barOf(at)}
                className="info-label opening-arrow inverse-filled field-outlined attentive prior-approached corner-after"
                htmlFor={`measured-fold-${at}-radio`}>{heading}</label>
              <MeasuredPanel namedBy={barOf(at)}>
                <p className="info-paragraph">{story}</p>
              </MeasuredPanel>
            </li>)}
        </ul>
      </fieldset>
    </section>
  </OpenFolds.Provider>;
};
