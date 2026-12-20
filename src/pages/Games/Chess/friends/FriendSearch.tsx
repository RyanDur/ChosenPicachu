import {FC, useId, useState} from 'react';
import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {useFriendSearch} from './useFriendSearch';

const longestName = 30;

type FriendSearchProps = {readonly describedBy: string};

export const FriendSearch: FC<FriendSearchProps> = ({describedBy}) => {
  const id = useId();
  const {search, searchFor, timesFollowed} = useFriendSearch();
  const {key} = useLocation();
  const wentBack = useNavigationType() === NavigationType.Pop;
  const [field, setField] = useState({at: key, typed: timesFollowed > 0 ? '' : search});
  if (field.at !== key) setField({at: key, typed: wentBack ? search : field.typed});
  return <search className="friend-search">
    <label className="off-screen" htmlFor={id}>Search your list and Lichess</label>
    <input type="search" id={id} className="friend-search-field card club-outlined rounded-corners paragraph reachable"
      placeholder="Search your list and Lichess" aria-describedby={describedBy} autoComplete="off" spellCheck={false}
      maxLength={longestName} autoFocus={timesFollowed > 0} value={field.typed}
      onChange={({currentTarget: {value}}) => {
        setField({at: key, typed: value});
        searchFor(value);
      }}/>
  </search>;
};
