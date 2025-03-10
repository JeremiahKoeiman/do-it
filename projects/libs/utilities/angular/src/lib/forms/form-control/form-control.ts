import { FormControl as AngularFormControl, FormControlStatus } from '@angular/forms';
import { PropType, equals } from '@org/utilities/core';
import { Memoize } from '@org/utilities/reactive';
import { observeProperty } from '@org/utilities/rxjs';

import { Observable, combineLatest, distinctUntilChanged, map, merge, shareReplay, startWith } from 'rxjs';

export class FormControl<TValue> extends AngularFormControl<TValue> {
  @Memoize public get status$(): Observable<FormControlStatus> {
    return observeProperty(this as AngularFormControl, 'status').pipe(startWith(this.status), shareReplay(1));
  }

  @Memoize public get value$(): Observable<TValue> {
    return observeProperty(this as AngularFormControl, 'value').pipe(startWith(this.value), shareReplay(1));
  }

  @Memoize public get rawValue$(): Observable<TValue> {
    return merge(this.status$, this.value$).pipe(
      map(() => this.getRawValue()),
      startWith(this.getRawValue()),
      distinctUntilChanged(equals),
      shareReplay(1)
    );
  }

  @Memoize public get errors$(): Observable<PropType<AngularFormControl<TValue>, 'errors'>> {
    return observeProperty(this as AngularFormControl, 'errors').pipe(
      startWith(this.errors),
      distinctUntilChanged(equals),
      shareReplay(1)
    );
  }

  @Memoize public get hasTouchedErrors$(): Observable<boolean> {
    return combineLatest({ touched: this.touched$, errors: this.errors$ }).pipe(
      map(({ touched, errors }) => {
        return errors && touched;
      }),
      distinctUntilChanged(),
      startWith(!!this.errors && this.touched),
      shareReplay(1)
    );
  }

  @Memoize private get touched$(): Observable<boolean> {
    return observeProperty(this as AngularFormControl, 'touched').pipe(startWith(this.touched), shareReplay(1));
  }
}
