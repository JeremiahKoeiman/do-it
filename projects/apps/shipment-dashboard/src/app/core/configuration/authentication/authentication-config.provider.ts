import { EnvironmentProviders, Provider } from '@angular/core';
import { provideAuthenticationService } from '@org/authentication/core';
import { provideHttpClients } from '@org/authentication/http';

import { OidcSecurityService } from 'angular-auth-oidc-client';

import { provideOidcAuth } from './oidc/oidc.provider';

export function provideAuthConfig(): (Provider | EnvironmentProviders)[] {
  return [
    // JEX Authenticated and Anonymous HttpClients
    provideHttpClients(),

    // OIDC Authentication
    provideOidcAuth(),

    // Provide JEX compatible Authentication Service
    provideAuthenticationService(OidcSecurityService)
  ];
}
