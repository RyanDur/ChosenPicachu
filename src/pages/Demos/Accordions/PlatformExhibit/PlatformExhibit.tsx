import {FC, ReactElement} from 'react';
import {useControls} from '../../readerSettings/useControls';
import {Exhibit} from '../../Exhibit';
import {FoldType} from '../../readerSettings';
import {Fold, matchFoldType} from '../exhibitFolds';
import {ExclusiveToggleAccordion} from './ExclusiveToggleAccordion';
import {InclusiveToggleAccordion} from './InclusiveToggleAccordion';

const exhibitNames: Record<FoldType, string> = {
  inclusive: 'Inclusive accordion using details elements',
  exclusive: 'Exclusive accordion using details elements'
};

export const PlatformExhibit: FC<{folds: Record<FoldType, Fold[]>}> = ({folds}) => {
  const {foldType, foldMotion} = useControls();
  return <Exhibit name={exhibitNames[foldType]}>
    {matchFoldType(foldType, {
      inclusive: (): ReactElement => <InclusiveToggleAccordion className={foldMotion} folds={folds.inclusive}/>,
      exclusive: (): ReactElement => <ExclusiveToggleAccordion className={foldMotion} folds={folds.exclusive}/>
    }).orNull()}
    <p className="paragraph"><strong className="bold">No script:</strong> details elements, with HTML and CSS alone.</p>
  </Exhibit>;
};
