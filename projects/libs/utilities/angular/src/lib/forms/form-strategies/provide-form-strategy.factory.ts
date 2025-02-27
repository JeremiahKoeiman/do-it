import { InjectionToken, Provider, inject } from '@angular/core';

import { CreateFormFactory } from './form-strategy.model';
import { FormStrategyService } from './form-strategy.service';

export function provideFormStrategy<Strategy>(strategies: Strategy[], injectionToken: InjectionToken<Strategy[]>): Provider {
  return strategies.map(strategy => ({ provide: injectionToken, useClass: strategy, multi: true }));
}

export function createStrategyFormFactory<FormConfig, FormGroup, Strategy extends FormStrategyService<FormConfig, FormGroup>>(
  injectionToken: InjectionToken<Strategy[]>
): CreateFormFactory<FormConfig, FormGroup> {
  const formStrategies: Strategy[] = [...(inject(injectionToken, { optional: true }) ?? [])];

  return {
    createForm: (config?: FormConfig): FormGroup => {
      const strategy = formStrategies.find(strategy => strategy.shouldUseStrategy(config));

      if (!strategy) {
        throw new Error(`Form creation strategy not found for ${injectionToken.toString()} with config ${JSON.stringify(config)}`);
      }

      return strategy.createForm(config);
    }
  };
}
