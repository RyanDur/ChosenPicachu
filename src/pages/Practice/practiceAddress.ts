import {Concern, concerns} from '@pages/Record/concerns';
import {matchPath} from 'react-router';
import {Maybe, maybe} from '@ryandur/sand';
import {Paths} from '@navigation';

const of = (concern: Concern): string => `${Paths.practice}${concerns.idOf(concern)}/`;

const formerTabs: ReadonlyMap<string, Concern> = new Map([['dynamic', 'Behavior'], ['dynamic-interaction', 'Behavior']]);

const concernFromSegment = (segment?: string): Maybe<Concern> =>
  maybe(concerns.inOrder.find(concern => concerns.idOf(concern) === segment));

const concernForSavedTab = (tabId = ''): Concern =>
  maybe(formerTabs.get(tabId)).either(former => former, () => concernFromSegment(tabId).orElse<Concern>('Structure'));

const ofPlace = (place: string): Maybe<string> =>
  maybe(matchPath(Paths.practiceTab, place)?.params.concern).mBind(concernFromSegment).map(of);

export const practiceAddress = {of, ofPlace, concernFromSegment, concernForSavedTab};
