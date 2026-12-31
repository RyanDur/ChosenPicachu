import {maybe} from '@ryandur/sand';
import {Art, MuseumReply} from '@components/museums';
import {unions} from '@components/unions';
import type {Listing} from '@page/Header';
import {galleryListing} from '@pages/Gallery';

type NamedPage = {readonly pageName: string; readonly listed: Listing};

const ofPiece = ({title, artistInfo}: Art): Listing => ({
  title: `${title} · ${galleryListing.title}`,
  description: maybe(artistInfo)
    .map(artist => `${title}, by ${artist}, from the gallery’s wall.`)
    .orElse(`${title}, from the gallery’s wall.`)
});

const onEasel = (easel: MuseumReply<Art>): NamedPage => unions.someCaseOf(easel, {
  answered: ({answer}): NamedPage => ({pageName: answer.title, listed: ofPiece(answer)})
}).orElse({pageName: 'A piece', listed: galleryListing});

export const listingBuilder = {onEasel};
