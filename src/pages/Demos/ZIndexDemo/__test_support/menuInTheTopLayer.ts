import {screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {exhibitReads} from './exhibit-reads';

const exhibitRegion = (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The menu in the top layer'});

const raiseCardOne = async (): Promise<HTMLElement> =>
  within(await exhibitRegion()).getByRole('checkbox', {name: /Give card one z-index: 9999\.$/});

export const menuInTheTopLayer = {
  find: exhibitRegion,
  raiseCardOne,
  togglesCardOne: async (): Promise<void> => userEvent.click(await raiseCardOne()),
  whatTheListDid: async (): Promise<HTMLElement> => exhibitReads.whatTheListDid(await exhibitRegion()),
  comparedWith: async (): Promise<HTMLElement> =>
    within(await exhibitRegion()).getByRole('status', {name: 'Compared with:'}),
  markedRules: async (): Promise<string[]> => {
    const [css] = exhibitReads.cssSamples(await exhibitRegion());
    return exhibitReads.markedLines(css);
  }
};
