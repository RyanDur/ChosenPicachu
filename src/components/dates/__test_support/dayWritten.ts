import {CalendarDay, calendarDay} from '../calendarDay';

export const dayWritten = (text: string): CalendarDay =>
  calendarDay.read(text).either(day => day, () => {
    throw new Error(`${text} is no calendar day`);
  });
