import { AbstractControl, FormControlStatus, FormGroup as AngularFormGroup } from '@angular/forms';
import { PropType, equals } from '@org/utilities/core';
import { Memoize } from '@org/utilities/reactive';
import { observeProperty } from '@org/utilities/rxjs';

import {
  Observable,
  combineLatest,
  distinctUntilChanged,
  map,
  merge,
  of,
  shareReplay,
  startWith,
  switchMap
} from 'rxjs';

import { FormArray } from '../form-array/form-array';
import { FormControl } from '../form-control/form-control';

export class FormGroup<TControl extends { [K in keyof TControl]: AbstractControl }> extends AngularFormGroup<TControl> {
  @Memoize public get status$(): Observable<FormControlStatus> {
    return observeProperty(this as AngularFormGroup, 'status').pipe(startWith(this.status), shareReplay(1));
  }

  @Memoize public get value$(): Observable<PropType<AngularFormGroup<TControl>, 'value'>> {
    return observeProperty(this as AngularFormGroup, 'value').pipe(startWith(this.value), shareReplay(1));
  }

  @Memoize public get rawValue$(): Observable<PropType<AngularFormGroup<TControl>, 'value'>> {
    return merge(this.status$, this.value$).pipe(
      map(() => this.getRawValue()),
      startWith(this.getRawValue()),
      distinctUntilChanged(equals),
      shareReplay(1)
    );
  }

  @Memoize public get errors$(): Observable<PropType<AngularFormGroup<TControl>, 'errors'>> {
    return observeProperty(this as AngularFormGroup, 'errors').pipe(
      startWith(this.errors),
      distinctUntilChanged(equals),
      shareReplay(1)
    );
  }

  @Memoize public get hasTouchedErrors$(): Observable<boolean> {
    return combineLatest({ touched: this.touched$, errors: this.errors$ }).pipe(
      switchMap(({ touched, errors }) => {
        if (errors && touched) {
          return of(true);
        }

        return combineLatest(
          Object.values(this.controls).map(
            (nestedControl: FormGroup<TControl> | FormControl<TControl> | FormArray<AbstractControl>) =>
              nestedControl.hasTouchedErrors$
          )
        ).pipe(
          map(controlsHasTouchedErrors =>
            controlsHasTouchedErrors.some(nestedControlHasTouchedErrors => nestedControlHasTouchedErrors)
          )
        );
      }),
      distinctUntilChanged(),
      startWith(!!this.errors && this.touched),
      shareReplay(1)
    );
  }

  @Memoize private get touched$(): Observable<boolean> {
    return observeProperty(this as AngularFormGroup, 'touched').pipe(startWith(this.touched), shareReplay(1));
  }
}
