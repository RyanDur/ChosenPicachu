import {FC} from 'react';
import {centeredMainLook, Header} from '@page';
import names from '@navigation/names.json';
import {NoRoom} from './NoRoom';

export const Room: FC = () => <><Header pageName="No such room" listed={names.noRoom}/><main className={centeredMainLook}><NoRoom/></main></>;
