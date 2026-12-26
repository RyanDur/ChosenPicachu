import {ChangeEvent, FC, useReducer} from 'react';
import {classes} from '@components';
import {AccordionProps} from './accordion-props';
import {MeasuredPanel} from './MeasuredPanel';
import {Closed, foldChange, Opened} from './fold-change';
import {openFolds} from './open-folds';
import {OpenFolds} from './OpenFolds';
import './Accordions.css';
import './OldWayMotion.css';

const toggled = ({currentTarget}: ChangeEvent<HTMLInputElement>, bar: string): Opened | Closed =>
  currentTarget.checked ? foldChange.opened({bar}) : foldChange.closed({bar});

const barOf = (at: number): string => `measured-fold-${at}-checkbox-label`;

export const InclusiveMeasuredAccordion: FC<AccordionProps> = ({
  className,
  folds
}) => {
  const [open, dispatch] = useReducer(openFolds.together, []);
  return <OpenFolds.Provider value={open}>
    <section className={classes.of('inclusive-accordion', className)}>
      <fieldset>
        <legend className="off-screen">folds</legend>
        <ul className="accordion">
          {folds.map(({heading, story}, at) =>
            <li key={heading} className="fold">
              <input id={`measured-fold-${at}-checkbox`} className="info-toggle off-screen" type="checkbox"
                onChange={event => dispatch(toggled(event, barOf(at)))}/>
              <label id={barOf(at)}
                className="info-label opening-arrow inverse-filled field-outlined attentive prior-approached corner-after"
                htmlFor={`measured-fold-${at}-checkbox`}>{heading}</label>
              <MeasuredPanel namedBy={barOf(at)}>
                <p className="info-paragraph">{story}</p>
              </MeasuredPanel>
            </li>)}
        </ul>
      </fieldset>
    </section>
  </OpenFolds.Provider>;
};
