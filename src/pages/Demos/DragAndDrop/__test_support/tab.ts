import {screen} from '@testing-library/react';

export const dragSortTab = {
  theExhibit: (): Promise<HTMLElement> => screen.findByRole('region', {name: 'The item that lifts'}),
  paragraphsStarting: (starts: RegExp[]): HTMLElement[] => starts.map(start => screen.getByText(start))
};
