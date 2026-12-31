import {FC, ReactElement} from 'react';
import {matchOn} from '@ryandur/sand';
import {BehaviorPlate, PresentationPlate, StructurePlate} from '@pages/Home/plates';
import {Concern, concerns} from '../concerns';
import {calendar} from '../calendar';
import {recordAddress} from '../recordAddress';
import {StructureStory} from './StructureStory';
import {PresentationStory} from './PresentationStory';
import {BehaviorStory} from './BehaviorStory';
import {CarriedLink} from '@navigation/carriedLink';
import '../Record.css';
import './ConcernStories.css';

const matchConcern = matchOn([...concerns.inOrder]);

const ConcernStory: FC<{concern: Concern}> = ({concern}) =>
  <section className="concern-story trim-rule-above" aria-labelledby={concerns.idOf(concern)} tabIndex={-1}>
    {matchConcern(concern, {
      Structure: (): ReactElement => <StructurePlate className="story-plate"/>,
      Presentation: (): ReactElement => <PresentationPlate className="story-plate"/>,
      Behavior: (): ReactElement => <BehaviorPlate className="story-plate"/>
    }).orNull()}
    <h2 className="record-title title" id={concerns.idOf(concern)}>{concern}</h2>
    {matchConcern(concern, {
      Structure: (): ReactElement => <StructureStory/>,
      Presentation: (): ReactElement => <PresentationStory/>,
      Behavior: (): ReactElement => <BehaviorStory/>
    }).orNull()}
    <h3 className="sub-title">the moments it rests on</h3>
    <ol className="story-moments" aria-label={`${concern}, the moments it rests on`}>
      {calendar.inOrder.filter(key => concerns.moments[concern].includes(key)).map(key =>
        <li key={key}>
          <CarriedLink className="story-moment paragraph signpost" to={recordAddress.ofMoment(key)}>
            <time className="story-moment-year caption bold" dateTime={calendar.headings[key].date.year}>
              {calendar.headings[key].date.year}
            </time> {calendar.headings[key].title}
          </CarriedLink>
        </li>)}
    </ol>
  </section>;

export const ConcernStories: FC = () =>
  <>
    {concerns.inOrder.map(concern => <ConcernStory key={concern} concern={concern}/>)}
  </>;
