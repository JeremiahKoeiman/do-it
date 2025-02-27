import { nonNumberRegex } from '../regex/number';

export const getFunctionalKeys = (): string[] => [
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Tab',
  'Backspace',
  'Meta',
  'Control',
  'Shift',
  'Alt',
  'Delete'
];

export const preventNonNumberKeysFromBeingUsed = (event: KeyboardEvent): void => {
  const elementKey = event.key;

  if (nonNumberRegex.test(elementKey) && !getFunctionalKeys().includes(elementKey)) {
    event.preventDefault();
  }
};
