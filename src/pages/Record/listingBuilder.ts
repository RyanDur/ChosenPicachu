import {recordListing} from './recordListing';
import type {Listing} from '@page/Header';
import {numberWords} from './numberWords';

const ofRecord = (count: number): Listing => ({
  title: recordListing.title,
  description: recordListing.descriptionTemplate.replace('{moments}', numberWords.of(count).orElse(String(count)))
});

export const listingBuilder = {ofRecord};
