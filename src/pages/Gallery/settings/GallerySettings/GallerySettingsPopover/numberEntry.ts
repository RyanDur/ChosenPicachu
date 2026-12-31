import {not} from '@ryandur/sand';
import {numberField} from '@pages/Gallery/settings/fieldValues';

const reportsValidity = (field: HTMLInputElement): boolean => field.reportValidity();

const refusedGoesBackTo = (shown: number) => (field: HTMLInputElement): boolean => {
  if (field.checkValidity()) return true;
  numberField.shows(field, shown);
  return false;
};

const sending = (current: number, send: (value: number) => void) =>
  (accepted: (field: HTMLInputElement) => boolean) => (input: HTMLInputElement): void => {
    if (input.valueAsNumber === current || not(accepted(input))) return;
    send(input.valueAsNumber);
    numberField.shows(input, input.valueAsNumber);
  };

export const numberEntry = {reportsValidity, refusedGoesBackTo, sending};
