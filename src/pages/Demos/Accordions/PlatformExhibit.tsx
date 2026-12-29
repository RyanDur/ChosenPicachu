import {FC} from 'react';
import {useControls} from '../readerSettings/useControls';
import {Exhibit} from '../Exhibit';
import {FoldType} from '../readerSettings';
import {Fold} from './accordionProps';
import {platformBuilds} from './platformBuilds';

const exhibitNames: Record<FoldType, string> = {
  inclusive: 'Inclusive accordion using details elements',
  exclusive: 'Exclusive accordion using details elements'
};

export const PlatformExhibit: FC<{folds: Record<FoldType, Fold[]>}> = ({folds}) => {
  const {foldType, foldMotion} = useControls();
  const {Accordion: Platform} = platformBuilds[foldType];
  return <Exhibit name={exhibitNames[foldType]}>
    <Platform className={foldMotion} folds={folds[foldType]}/>
    <p className="paragraph"><strong className="bold">No script:</strong> details elements, with HTML and CSS alone.</p>
  </Exhibit>;
};
