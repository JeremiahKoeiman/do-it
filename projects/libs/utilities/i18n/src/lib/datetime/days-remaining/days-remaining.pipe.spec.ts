import { Component, Input } from '@angular/core';
import { defineMockLanguages, getTranslocoTestingModule, mockDutchLocaleProvider } from '@jex/unit-tests/i18n';
import { Translation } from '@jsverse/transloco';
import { SpectatorPipe, createPipeFactory } from '@ngneat/spectator';

import { DaysRemainingPipe } from './days-remaining.pipe';

/**
 * Due to current architecture we get a circular dep warning when importing the translations file.
 * Root cause: all translation files are in the OSS Staffing Agency Portal app folder.
 * Since this is a spec file, we can create our own translation for this test.
 * By using our own translations we isolate the functionality of the component from the actual translation.
 * TODO: first iteration: move translation files out of the Staffing Agency Portal folder into a shared folder.
 * TODO: second iteration: use types .ts translation files. It will:
 *   - isolate the test from the translations,
 *   - provide a type so the test translations and translation files are kept in sync
 */
const mockTranslations: Translation = {
  dates: {
    'days-remaining': '{{ daysRemaining }} dagen',
    'day-remaining': '1 dag',
    expired: 'Te laat'
  }
};

/**
 * Testing Pipes
 * @description Use the createPipeFactory() to provide all your providers. Any dependencies the Pipe has can be provided here.
 *  - the createPipe() method allows you to override any providers set in the createPipeFactory(),
 *  - if your Pipe is dependend on translations, provide the Transloco Testing module with the correct scope and translations,
 *  - place your mocks in consts below the test (whenever possible: always make sure you define them before usage), this makes your spec file easier to scan and read,
 *  - see https://github.com/ngneat/spectator?tab=readme-ov-file#testing-pipes for more documentation on testing pipes
 */
@Component({
  template: `
    <div>{{ days | daysRemaining }}</div>
  `
})
class CustomHostComponent {
  @Input() public prop: number | undefined;
}

describe('DaysRemainingPipe', () => {
  let spectator: SpectatorPipe<DaysRemainingPipe>;
  const createPipe = createPipeFactory({
    pipe: DaysRemainingPipe,
    host: CustomHostComponent,

    providers: [mockDutchLocaleProvider],
    imports: [
      getTranslocoTestingModule({
        langs: defineMockLanguages(mockTranslations, 'nl')
      })
    ]
  });

  /**
   * The pipe created in the beforeEach can be reused by reassigning the prop in the Host Component
   * Now we only have to defined the createPipe() once
   */
  beforeEach(() => {
    spectator = createPipe('{{ days | daysRemaining }}');
  });

  // Use logical blocks to group your tests
  describe('constructor', () => {
    it('should create an component instance', () => {
      spectator.setHostInput({ days: 0 });

      const instance = spectator.element;

      expect(instance).toBeDefined();
    });
  });

  it(`should show a singular day remaining`, () => {
    spectator.setHostInput({ days: 1 });

    expect(spectator.element).toHaveExactTrimmedText('1 dag'); // toHaveExactTrimmedText() will check for an exact match of the string
  });

  it(`should show a plural days remaining`, () => {
    spectator.setHostInput({ days: 2 });

    expect(spectator.element).toHaveExactTrimmedText('2 dagen'); // toHaveExactTrimmedText() will check for an exact match of the string
  });

  /**
   * Spectator will run the internal .detectChanges() when calling setHostInput(),
   * When testing the same output for multiple inputs, we can cluster the tests with multiple expect() in a single test,
   */
  it(`should show a too late message on 0 days or a negative days remaining`, () => {
    spectator.setHostInput({ days: 0 });
    expect(spectator.element).toHaveExactTrimmedText('Te laat'); // toHaveExactTrimmedText() will check for an exact match of the string
    spectator.setHostInput({ days: -1 });
    expect(spectator.element).toHaveExactTrimmedText('Te laat'); // toHaveExactTrimmedText() will check for an exact match of the string
  });
});
