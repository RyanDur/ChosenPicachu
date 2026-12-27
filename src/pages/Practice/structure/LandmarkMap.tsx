import {FC} from 'react';
import wideFrame from '../drawings/landmark-map-wide.svg?url&no-inline';
import stackedFrame from '../drawings/landmark-map-stacked.svg?url&no-inline';
import phoneFrame from '../drawings/landmark-map-phone.svg?url&no-inline';
import {phoneQuery, windowQueries} from '@page/thePage';
import {practiceDrawings} from '../drawings';
import '../PracticeDrawing.css';

const {wide, stacked, phone} = practiceDrawings.byName['landmark-map'].sizes;

export const LandmarkMap: FC = () =>
  <figure className="practice-drawing">
    <picture className="center">
      <source media={phoneQuery} srcSet={phoneFrame} width={phone.width} height={phone.height}/>
      <source media={windowQueries.narrow} srcSet={stackedFrame}
        width={stacked.width} height={stacked.height}/>
      <img className="drawing" src={wideFrame} width={wide.width} height={wide.height} alt=""/>
    </picture>
    <figcaption className="caption"><strong className="bold">The page’s table of contents.</strong> Each landmark, with
      its element and, where it has one, its name. The tabs’ nav sits inside main, and the banners’ section comes last
      on the page. On a phone, the pages and feedback section and the tabs show at the foot, and the site’s nav opens
      from Menu.
    </figcaption>
  </figure>;
