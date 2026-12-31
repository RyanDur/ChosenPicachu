import type {FriendBook} from '../friendBook';
import type {Teller} from './useAsking';

export type QuestionNeeds = {
  readonly known: FriendBook;
  readonly tells: Teller;
};
