import {recordListing} from './record-listing';
import type {Listing} from '@page';
import {spelled} from './moments';

const ofRecord = (count: number): Listing => ({
  title: recordListing.title,
  description: recordListing.descriptionTemplate.replace('{moments}', spelled.out(count).orElse(String(count)))
});

export const listing = {ofRecord};
