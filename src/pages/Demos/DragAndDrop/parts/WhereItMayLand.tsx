import {FC} from 'react';
import {dragSortBook} from '../drag-sort-book';

export const WhereItMayLandIntroduction: FC = () =>
  <p className="paragraph">{dragSortBook.whereItMayLand.says}</p>;
