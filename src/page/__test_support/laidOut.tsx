import {FC} from 'react';
import {screen} from '@testing-library/react';
import {useIsPhone} from '../useIsPhone';

export const LaidOut: FC = () => <p>{useIsPhone() ? 'laid out for a phone' : 'laid out for a desktop'}</p>;

export const laidOut = {
  says: (layout: 'phone' | 'desktop'): Promise<HTMLElement> => screen.findByText(`laid out for a ${layout}`)
};
