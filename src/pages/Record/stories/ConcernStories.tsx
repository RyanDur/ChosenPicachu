import {FC} from 'react';
import {PropsWithClassName} from '@components';
import {BehaviorPlate, PresentationPlate, StructurePlate} from '@pages/Home/plates';
import {Concern, concerns} from '../concerns';
import {calendar} from '../calendar';
import {recordAddress} from '../recordAddress';
import {StructureStory} from './StructureStory';
import {PresentationStory} from './PresentationStory';
import {BehaviorStory} from './BehaviorStory';
import {CarriedLink} from '@navigation/carriedLink';

const stories: Record<Concern, FC> = {
  'Structure': StructureStory,
  'Presentation': PresentationStory,
  'Behavior': BehaviorStory
};

const plates: Record<Concern, FC<PropsWithClassName>> = {
  'Structure': StructurePlate,
  'Presentation': PresentationPlate,
  'Behavior': BehaviorPlate
};

const ConcernStory: FC<{concern: Concern}> = ({concern}) => {
  const Essay = stories[concern];
  const Plate = plates[concern];
  return <section className="story trim-rule-above" aria-labelledby={concerns.idOf(concern)} tabIndex={-1}>
    <Plate className="story-plate"/>
    <h2 className="record-title title" id={concerns.idOf(concern)}>{concern}</h2>
    <Essay/>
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
};

export const ConcernStories: FC = () =>
  <>
    {concerns.inOrder.map(concern => <ConcernStory key={concern} concern={concern}/>)}
  </>;
