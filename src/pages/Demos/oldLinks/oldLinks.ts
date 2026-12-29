import {Path} from 'react-router';
import {Maybe} from '@ryandur/sand';
import type {DecodedChoices} from '@navigation/searchParams';
import type {RetiredChoices} from './retiredChoices';

export type OldLinks = {
  readonly movedFrom: (
    pathname: string, decoded: DecodedChoices, hash: string, namesAsWritten: ReadonlySet<string>
  ) => Maybe<Path>;
  readonly retired: RetiredChoices;
};
