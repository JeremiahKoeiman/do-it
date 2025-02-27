import { default as fastDeepEqual } from 'fast-deep-equal/es6';

export const equals = <T>(a: T, b: T): boolean => fastDeepEqual(a, b);
