/**
 * @description A FormGroup Value takes the values of all child controls.
 * It is possible for some of the controls to be null or not set, therefore these values are partial
 * This type basicly converts T to a Deep Partial type, so all root properties and deep properties will be partial
 */
export type FormGroupValue<T> = {
  [P in keyof T]?: T[P] extends object ? FormGroupValue<T[P]> : T[P];
};
