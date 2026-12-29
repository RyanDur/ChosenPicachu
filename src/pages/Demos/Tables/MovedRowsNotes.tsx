import {FC} from 'react';
import {HeldOrderNote} from './HeldOrderNote';
import {GrabNote} from './GrabNote';
import {MoveReported} from './MoveReported';
import './TableTold.css';

export const MovedRowsNotes: FC = () => <>
  <HeldOrderNote/>
  <GrabNote/>
  <MoveReported/>
</>;
