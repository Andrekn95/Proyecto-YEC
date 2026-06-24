import {Component, inject, OnInit, signal} from '@angular/core';
import {Router} from '@angular/router';

import {MessageService} from 'primeng/api';
import {Button} from 'primeng/button';
import {TableModule} from 'primeng/table';
import {ToastModule} from 'primeng/toast';
import {TooltipModule} from 'primeng/tooltip';

import {EnrollmentCapacityHttpService} from '../../services/enrollment-capacity-http.service';

@Component({
    selector: 'app-enrollment-capacity-list',

    standalone: true,

    imports: [
        TableModule,
        Button,
        ToastModule,
        TooltipModule,
    ],

    providers: [
        MessageService,
    ],

    templateUrl: './enrollment-capacity-list.html',
})
export class EnrollmentCapacityList implements OnInit {

    private readonly service =
        inject(EnrollmentCapacityHttpService);

    private readonly router =
        inject(Router);

    private readonly messageService =
        inject(MessageService);

    protected data =
        signal<any[]>([]);

    protected loading =
        signal(false);

    ngOnInit(): void {
        this.loadData();
    }

    loadData(): void {

        this.loading.set(true);

        this.service.findAll().subscribe({

            next: (response: any) => {

                this.data.set(
                    response.data ?? response
                );

                this.loading.set(false);

            },

            error: () => {

                this.loading.set(false);

                this.messageService.add({

                    severity: 'error',

                    summary: 'Error',

                    detail: 'No fue posible cargar los registros.',

                    life: 4000,

                });

            },

        });

    }

   create(): void {
    this.router.navigate([
        '/main/admin/enrollment-capacity/form'
    ]);
}

  edit(id: string): void {
    this.router.navigate([
        '/main/admin/enrollment-capacity/form',
        id,
    ]);
}

 remove(item: any): void {

    if (!confirm('¿Desea eliminar este registro?')) {
        return;
    }

    this.service.remove(item.id).subscribe({

        next: () => {

            this.messageService.add({

                severity: 'success',

                summary: 'Correcto',

                detail: 'Registro eliminado.',

            });

            this.loadData();

        },

        error: (err) => {

            this.messageService.add({

                severity: 'warn',

                summary: 'No permitido',

                detail:
                    err.error.message ??
                    'Existen estudiantes matriculados.',

            });

        }

    });

}
}