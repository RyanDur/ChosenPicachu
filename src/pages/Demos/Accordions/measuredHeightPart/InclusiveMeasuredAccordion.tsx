import {ChangeEvent, FC, useId, useReducer} from 'react';
import {classes} from '@components';
import {AccordionProps} from '../folds';
import {MeasuredPanel} from './MeasuredPanel';
import {Closed, foldChange, Opened} from './foldChange';
import {foldRules} from './foldRules';
import {OpenFoldsContext} from './openFoldsContext';
import '../Accordions.css';
import '../HandBuiltFoldMotion.css';

const toggled = ({currentTarget}: ChangeEvent<HTMLInputElement>, bar: string): Opened | Closed =>
  currentTarget.checked ? foldChange.opened({bar}) : foldChange.closed({bar});

export const InclusiveMeasuredAccordion: FC<AccordionProps> = ({
  className,
  folds
}) => {
  const accordionId = useId();
  const barOf = (at: number): string => `${accordionId}-fold-${at}-checkbox-label`;
  const [open, dispatch] = useReducer(foldRules.together, []);
  return <OpenFoldsContext.Provider value={open}>
    <section className={classes.of('inclusive-accordion', className)}>
      <fieldset>
        <legend className="off-screen">folds</legend>
        <ul className="accordion">
          {folds.map(({heading, story}, at) =>
            <li key={heading} className="fold">
              <input id={`${accordionId}-fold-${at}-checkbox`} className="info-toggle off-screen" type="checkbox"
                onChange={event => dispatch(toggled(event, barOf(at)))}/>
              <label id={barOf(at)}
                className="info-label opening-arrow inverse-filled field-outlined attentive prior-approached corner-after"
                htmlFor={`${accordionId}-fold-${at}-checkbox`}>{heading}</label>
              <MeasuredPanel namedBy={barOf(at)}>
                <p className="info-paragraph">{story}</p>
              </MeasuredPanel>
            </li>)}
        </ul>
      </fieldset>
    </section>
  </OpenFoldsContext.Provider>;
};
