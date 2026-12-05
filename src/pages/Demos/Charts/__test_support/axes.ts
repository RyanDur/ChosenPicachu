import {screen, within} from '@testing-library/react';

const theChart = (name: string): HTMLElement => screen.getByRole('region', {name});

const priceLabel = (chart: string, price: string): HTMLElement => within(theChart(chart)).getByText(price);

const timeMarks = (chart: string): HTMLElement[] => within(theChart(chart)).getAllByRole('time');

export const chartAxes = {theChart, priceLabel, timeMarks};
