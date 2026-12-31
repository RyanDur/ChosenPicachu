import {screen} from '@testing-library/react';

const announcingRoles = ['status', 'alert', 'log'] as const;

const include = (line: HTMLElement): boolean => announcingRoles
  .flatMap(role => screen.queryAllByRole(role, {hidden: true}))
  .some(region => region.contains(line) || line.contains(region));

export const announcements = {include};
