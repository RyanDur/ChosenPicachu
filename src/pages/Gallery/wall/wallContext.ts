import {createContext, Dispatch} from 'react';
import {AllArt, MuseumReply, museumReply, ReplyChange} from '@components/museums';

export type Wall = {
  wall: MuseumReply<AllArt>;
  dispatch: Dispatch<ReplyChange<AllArt>>;
};

export const WallContext = createContext<Wall>({wall: museumReply.initial, dispatch: () => undefined});
