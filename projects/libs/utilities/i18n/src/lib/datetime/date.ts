import { format, max } from 'date-fns';

import { DATETIME_FORMATS } from './datetime-formatting';

const MONTH_OFFSET = 1;
const PAD_START_NUMBER = 2;
const DAYS_IN_WEEK = 7;
const DAYS_BEFORE_MONDAY = 6;

export const NL_DATE_FORMAT = 'dd-MM-yyyy';

export const toStringWithoutTimeZone = (date: Date): string => {
  const year = date.getFullYear();
  const month = date.getMonth() + MONTH_OFFSET;
  const day = date.getDate();
  return `${year}-${month.toString().padStart(PAD_START_NUMBER, '0')}-${day.toString().padStart(PAD_START_NUMBER, '0')}T00:00:00Z`;
};

export const toDateWithoutTimeZone = (date: Date): Date => new Date(toStringWithoutTimeZone(date));

export const getDateOfLastMonday = (date: Date): Date => {
  const daysSinceMonday = (date.getDay() + DAYS_BEFORE_MONDAY) % DAYS_IN_WEEK;
  return toDateWithoutTimeZone(new Date(date.getFullYear(), date.getMonth(), date.getDate() - daysSinceMonday));
};

export const dateIsLargerOrEquals = (left: Date, right: Date): boolean => {
  const leftDate = new Date(left);
  const rightDate = new Date(right);

  leftDate.setHours(0, 0, 0, 0);
  rightDate.setHours(0, 0, 0, 0);

  return leftDate >= rightDate;
};

export const getMaxDate = (dates: (Date | string)[]): Date => max(dates.filter(x => x !== undefined).map(x => new Date(x)));

export const addDaysToDate = (date: Date, days: number, resetTime = true): Date => {
  date.setDate(date.getDate() + days);

  if (resetTime) {
    date.setHours(0, 0, 0, 0);
  }
  return date;
};

export const addMonthsAndSetToEndOfMonth = (date: Date, monthsToAdd: number): Date => {
  const resultDate = new Date(date);
  const futureMonth = resultDate.getMonth() + monthsToAdd;
  resultDate.setMonth(futureMonth);

  return new Date(resultDate.getFullYear(), resultDate.getMonth() + 1, 0);
};

export const dateToInputDateValue = (date: Date | string | undefined): string | undefined => {
  if (!date) {
    return undefined;
  }

  const d = new Date(date);
  if (isNaN(d.getTime())) {
    return undefined;
  }

  return format(d, DATETIME_FORMATS.default);
};

export const dateToInputTimeValue = (date: Date | string | undefined): string | undefined => {
  if (!date) {
    return undefined;
  }

  const d = new Date(date);
  const hours = d.getHours();
  const minutes = d.getMinutes();

  return `${hours < 10 ? '0' : ''}${hours}:${minutes < 10 ? '0' : ''}${minutes}`;
};

export const combineInputDateAndTime = (date: string, time: string): Date => {
  const dateParts: string[] = date.split('-');
  const timeParts: string[] = time.split(':');
  const year: number = +dateParts[0];
  const month: number = +dateParts[1] - 1; // Month is 0-indexed
  const day: number = +dateParts[2];
  const hours: number = +timeParts[0];
  const minutes: number = +timeParts[1];

  return new Date(year, month, day, hours, minutes);
};
