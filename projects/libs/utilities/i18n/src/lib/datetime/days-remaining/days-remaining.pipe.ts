import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

@Pipe({
  standalone: true,
  name: 'daysRemaining'
})
export class DaysRemainingPipe implements PipeTransform {
  private readonly translocoService: TranslocoService = inject(TranslocoService);

  public transform(daysRemaining: number | undefined): string {
    if (daysRemaining === undefined) {
      return '';
    }
    if (daysRemaining >= 1) {
      return daysRemaining === 1
        ? this.translocoService.translate('dates.day-remaining')
        : this.translocoService.translate('dates.days-remaining', { daysRemaining });
    } else {
      return this.translocoService.translate('dates.expired');
    }
  }
}
