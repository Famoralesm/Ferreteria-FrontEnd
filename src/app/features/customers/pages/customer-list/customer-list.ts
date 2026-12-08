import {
  Component,
  OnInit, ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';

import { CustomerTable } from '../../components/customer-table/customer-table';
import { NotificationService } from '../../../../core/services/notification.service';
import { CustomerService } from '../../../../core/services/customer.service';
import { Customer } from '../../../../core/models/customer/customer';
import { Observable, map } from 'rxjs';

@Component({
  selector: 'app-customer-list',
  standalone: true,

  imports: [
    CommonModule,
    ButtonModule,
    ConfirmDialogModule,
    CustomerTable,

  ],

  templateUrl: './customer-list.html',
  styleUrl: './customer-list.scss',
  providers: [ConfirmationService]
})
export class CustomerList implements OnInit {

  customers: Customer[] = [];
  

  constructor(
    private notificationService: NotificationService,
    private customerService: CustomerService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private confirmationService: ConfirmationService
  ) {}

ngOnInit(): void {

  this.loadCustomers();
}

loadCustomers(): void {

  this.customerService
    .findAll()
    .subscribe({

      next: data => {

        console.log(
          'CLIENTES RECIBIDOS:',
          data
        );

        this.customers = data;

        // Actualiza la vista después de recibir los datos.
        this.cdr.detectChanges();

      },

      error: err => {

        console.error(
          'Error cargando clientes:',
          err
        );

      }

    });

}

  newCustomer(): void {

    this.router.navigate([
      '/customers/new'
    ]);

  }

  view(id: number): void {

    this.router.navigate([
      '/customers',
      id
    ]);

  }

  edit(id: number): void {

    this.router.navigate([
      '/customers/edit',
      id
    ]);

  }

toggleActive(id: number): void {

  const customer = this.customers.find(
    item => item.id === id
  );

  if (!customer) {
    return;
  }

  const action = customer.activo ? 'desactivar' : 'activar';
  this.confirmationService.confirm({
    header: `Confirmar ${action} cliente`,
    message: `¿Deseas ${action} al cliente "${customer.nombre}"?`,
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: `Sí, ${action}`,
    rejectLabel: 'Cancelar',
    acceptButtonStyleClass: customer.activo ? 'p-button-danger' : 'p-button-success',
    accept: () => this.changeCustomerStatus(customer)
  });
}

private changeCustomerStatus(customer: Customer): void {
  const id = customer.id;

  if (!customer.ciudad?.id || !customer.comuna?.id) {
    this.notificationService.error('No es posible cambiar el estado: el cliente no tiene ciudad o comuna asociada.');
    return;
  }

  const request = {
    rut: customer.rut,
    nombre: customer.nombre,
    razonSocial: customer.razonSocial,
    giro: customer.giro,
    direccion: customer.direccion,
    ciudad: { id: customer.ciudad.id },
    comuna: { id: customer.comuna.id },
    email: customer.email,
    telefono: customer.telefono,
    activo: !customer.activo
  };

  const operation: Observable<void> = customer.activo
    ? this.customerService.delete(id)
    : this.customerService.update(id, request).pipe(
        map(() => undefined)
      );

  operation.subscribe({

    next: () => {

      customer.activo = !customer.activo;

    this.notificationService.success(
      `Cliente "${customer.nombre}" ${customer.activo ? 'activado' : 'desactivado'} correctamente.`
    );

      this.cdr.detectChanges();
    },

    error: (err: unknown) => {
      console.error('Error cambiando estado del cliente:', err);
      
      this.notificationService.error(
        'No se pudo cambiar el estado del cliente. Inténtalo nuevamente.'
      );
    }

  });
}



}