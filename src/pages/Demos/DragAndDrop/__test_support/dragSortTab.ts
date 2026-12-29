import {screen} from '@testing-library/react';

export const dragSortTab = {
  paragraphsStarting: (starts: RegExp[]): HTMLElement[] => starts.map(start => screen.getByText(start))
};
