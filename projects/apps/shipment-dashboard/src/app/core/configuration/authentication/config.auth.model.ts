import { LogLevel } from 'angular-auth-oidc-client';

export interface AuthConfig {
  authority: string;
  clientId: string;
  disableIatOffsetValidation?: boolean;
  maxIdTokenIatOffsetAllowedInSeconds?: number;
  logLevel: LogLevel | string;
}
