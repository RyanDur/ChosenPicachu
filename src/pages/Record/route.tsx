import {FC} from 'react';
import {Header} from '@page/Header';
import {PageError} from '@page/closedRoom';
import {RecordPage} from './RecordPage';
import {listingBuilder} from './listingBuilder';
import {calendar} from './calendar';

const header = <Header pageName="The record" listed={listingBuilder.ofRecord(calendar.inOrder.length)}/>;

export const ErrorBoundary: FC = () => <>{header}<main className="app-main field in-view"><PageError/></main></>;

export const Room: FC = () => <>{header}<main className="app-main field in-view"><RecordPage/></main></>;
