import {useContext} from 'react';
import {Maybe, maybe} from '@ryandur/sand';
import {KeptGame, Shelf} from './keptGames';
import {TheShelf} from './theShelf';

const nothingKept: Shelf = {games: [], unreadable: []};

export const useKeptGames = () => {
  const {read, keep, onPlayedElsewhere} = useContext(TheShelf);
  const shelf = read.map(found => found.orElse(nothingKept)).orElse(nothingKept);
  return {
    read,
    keep,
    onPlayedElsewhere,
    shelf,
    gameOn: (id: string): Maybe<KeptGame> => maybe(shelf.games.find(kept => kept.id === id))
  };
};
