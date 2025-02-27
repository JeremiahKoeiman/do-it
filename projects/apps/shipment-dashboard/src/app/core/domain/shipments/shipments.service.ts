import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Memoize } from '@org/utilities/reactive';

import { Observable, Subject, catchError, map, of, tap, throwError } from 'rxjs';

import { environment } from '#sd/environment';

import { SnackbarActionService } from '../../configuration/ui/snackbar/snackbar-action.service';
import { Routes } from '../../utilities/constants';
import { ApiPagination, ApiResult } from '../api/api-result.model';

import { mapShipmentDtosToShipments } from './mappers/shipment-dto.mapper';
import { mapShipmentsFormToShipmentsV2Dto } from './mappers/shipments-v2.mapper';
import { ShipmentV2Dto } from './models/shiments-v2.dto.model';
import { CreateShipment } from './models/shipment.form.model';
import { ShipmentDto } from './models/shipments.dto.model';
import { Shipment } from './models/shipments.model';

@Injectable({ providedIn: 'root' })
export class ShipmentsService {
  private readonly httpClient = inject(HttpClient);
  private readonly snackbarActionService = inject(SnackbarActionService);

  private readonly paginationSubject = new Subject<ApiPagination>();

  public getAll(pageIndex: number): Observable<Shipment[]> {
    console.log('shipments page index', pageIndex);
    return this.httpClient.get<ApiResult<ShipmentDto>>(`${environment.apiBaseUrl}/data-set.json`).pipe(
      tap(result => this.paginationSubject.next(result.pagination)),
      map(result => mapShipmentDtosToShipments(result.data))
    );
  }

  public create(shipment: CreateShipment): Observable<ShipmentV2Dto> {
    return of(shipment).pipe(
      map(mapShipmentsFormToShipmentsV2Dto),
      tap(() => {
        this.snackbarActionService.emitSuccess('SHIPMENTS.ALERT.SUCCESS', Routes.SHIPMENTS);
      }),
      catchError(error => {
        this.snackbarActionService.emitDanger('SHIPMENTS.ALERT.DANGER');
        return throwError(() => error);
      })
    );
    // return this.httpClient
    //   .post(`${environment.apiBaseUrl}/${environment.companyId}/shipments`, mapShipmentsFormToShipmentsV2Dto(shipment))
    //   .pipe(
    //     tap(() => {
    //       this.snackbarActionService.emitSuccess('SHIPMENTS.ALERT.SUCCESS', Routes.SHIPMENTS);
    //     }),
    //     catchError(error => {
    //       this.snackbarActionService.emitDanger('SHIPMENTS.ALERT.DANGER');
    //       return throwError(() => error);
    //     })
    //   );
  }

  @Memoize public get pagination$(): Observable<ApiPagination> {
    return this.paginationSubject.asObservable();
  }
}
