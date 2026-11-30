import {FC} from 'react';
import {Header, mainLook, PageError} from '@page';
import {RecordPage} from './RecordPage';
import {listing} from './listing';
import {moments} from './calendar';

const header = <Header pageName="The record" listed={listing.ofRecord(moments.inOrder.length)}/>;

export const ErrorBoundary: FC = () => <>{header}<main className={mainLook}><PageError/></main></>;

export const Room: FC = () => <>{header}<main className={mainLook}><RecordPage/></main></>;
