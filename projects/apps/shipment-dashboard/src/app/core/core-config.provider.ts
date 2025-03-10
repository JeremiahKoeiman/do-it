import { Provider, provideZoneChangeDetection } from '@angular/core';
import { PreloadAllModules, provideRouter, withPreloading, withRouterConfig } from '@angular/router';
import { CustomSerializer, ORG_STORAGE_DELIMITER, ORG_STORAGE_KEY } from '@org/utilities/storage';

import { provideNgxLocalstorage, withSerializer } from 'ngx-localstorage';

import { provideRoutes } from './routes/routes.provider';

export function provideCoreConfig(): Provider {
  return [
    // Angular
    provideZoneChangeDetection({ eventCoalescing: true }),

    // Routing
    provideRouter([], withRouterConfig({ paramsInheritanceStrategy: 'always' }), withPreloading(PreloadAllModules)),
    provideRoutes(),

    // Storage
    provideNgxLocalstorage(
      {
        prefix: ORG_STORAGE_KEY,
        delimiter: ORG_STORAGE_DELIMITER
      },
      withSerializer(CustomSerializer)
    )
  ];
}
