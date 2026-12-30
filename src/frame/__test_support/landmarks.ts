import {screen} from '@testing-library/react';
import {computeAccessibleName} from 'dom-accessibility-api';
import {hiddenElementOptions, namedSite} from '@pages/__test_support/site';
import {readingOrder} from '@__test_support/readingOrder';

export type Landmark = readonly [role: string, name: string];

const roles = ['banner', 'navigation', 'region', 'complementary', 'search', 'form', 'main', 'contentinfo'] as const;

const ofTheFrame = (element: HTMLElement): boolean => !element.parentElement?.closest('main');

export const landmarks = {
  arrived: (): Promise<HTMLElement> => screen.findByRole('main'),
  footerArrived: (): Promise<HTMLElement> => screen.findByRole('contentinfo'),
  ofTheFrame: (): Landmark[] => {
    const nav = screen.getByRole('navigation', namedSite);
    return [
      {role: 'navigation', element: nav},
      ...roles.flatMap(role => screen.queryAllByRole(role)
        .filter(element => element !== nav && ofTheFrame(element))
        .map(element => ({role, element})))
    ]
      .sort((one, other) => readingOrder.compare(one.element, other.element))
      .map(({role, element}) => [role, computeAccessibleName(element, hiddenElementOptions)]);
  }
};
