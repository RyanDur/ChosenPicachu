import {screen, within} from '@testing-library/react';

const theChart = (): HTMLElement => screen.getByRole('region', {name: 'a chart'});

const priceLabel = (price: string): HTMLElement => within(theChart()).getByText(price);

const timeMarks = (): HTMLElement[] => within(theChart()).getAllByRole('time');

export const chartAxes = {theChart, priceLabel, timeMarks};
