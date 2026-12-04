import {FC} from 'react';
import {centeredMainLook, Header} from '@page';
import {noRoomListing} from './no-room-listing';
import {NoRoom} from './NoRoom';

export const Room: FC = () => <><Header pageName="No such room" listed={noRoomListing}/><main className={centeredMainLook}><NoRoom/></main></>;
