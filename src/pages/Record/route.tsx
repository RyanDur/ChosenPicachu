import {FC} from 'react';
import {Header} from '@page';
import {PageError} from '@page/closedRoom';
import {RecordPage} from './RecordPage';
import {listing} from './listing';
import {calendar} from './calendar';

const header = <Header pageName="The record" listed={listing.ofRecord(calendar.inOrder.length)}/>;

export const ErrorBoundary: FC = () => <>{header}<main className="app-main field in-view"><PageError/></main></>;

export const Room: FC = () => <>{header}<main className="app-main field in-view"><RecordPage/></main></>;
