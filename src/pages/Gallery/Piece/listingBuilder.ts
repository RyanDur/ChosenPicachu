import {maybe} from '@ryandur/sand';
import {Art} from '@components/museums';
import type {Listing} from '@page/Header';
import {galleryListing} from '@pages/Gallery';

const ofPiece = ({title, artistInfo}: Art): Listing => ({
  title: `${title} · ${galleryListing.title}`,
  description: maybe(artistInfo)
    .map(artist => `${title}, by ${artist}, from the gallery’s wall.`)
    .orElse(`${title}, from the gallery’s wall.`)
});

export const listingBuilder = {ofPiece};
