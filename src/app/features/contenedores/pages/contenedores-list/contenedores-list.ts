import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSortModule, Sort, SortDirection } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { finalize } from 'rxjs';
import { ConfirmDialogData } from '../../../../core/models/confirm-dialog.model';
import { NotificationService } from '../../../../core/services/notification.service';
import { ConfirmDialog } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { SafeValuePipe } from '../../../../shared/pipes/safe-value.pipe';
import {
  ContenedorFormDialog,
  ContenedorFormDialogData,
} from '../../components/contenedor-form-dialog/contenedor-form-dialog';
import { Contenedor } from '../../models/contenedor.model';
import { ContenedorService } from '../../services/contenedor.service';

@Component({
  selector: 'app-contenedores-list',
  imports: [
    DatePipe,
    DecimalPipe,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    SafeValuePipe,
  ],
  templateUrl: './contenedores-list.html',
  styleUrl: './contenedores-list.scss',
})
export class ContenedoresList implements OnInit {
  private readonly service = inject(ContenedorService);
  private readonly dialog = inject(MatDialog);
  private readonly notifications = inject(NotificationService);

  readonly displayedColumns = [
    'id',
    'prefijo',
    'numero',
    'digitoControl',
    'idNaviera',
    'fechaFabricacion',
    'tara',
    'acciones',
  ];

  readonly contenedores = signal<Contenedor[]>([]);
  readonly loading = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly deletingId = signal<number | null>(null);

  readonly searchTerm = signal('');
  readonly sortActive = signal('id');
  readonly sortDirection = signal<SortDirection>('asc');
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);

  readonly filtered = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const list = this.contenedores();
    if (!term) {
      return list;
    }
    return list.filter(
      (c) =>
        (c.prefijo ?? '').toLowerCase().includes(term) ||
        (c.numero ?? '').toLowerCase().includes(term),
    );
  });

  readonly sorted = computed(() => {
    const active = this.sortActive();
    const direction = this.sortDirection() === 'desc' ? -1 : 1;
    return [...this.filtered()].sort(
      (a, b) => this.compareValues(this.sortValue(a, active), this.sortValue(b, active)) * direction,
    );
  });

  readonly paged = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.sorted().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.service
      .getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => {
          this.contenedores.set(data ?? []);
          this.clampPage();
        },
        error: () => {
          this.loadError.set('No se pudieron cargar los contenedores desde la API.');
        },
      });
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
    this.pageIndex.set(0);
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.pageIndex.set(0);
  }

  onSortChange(event: Sort): void {
    this.sortActive.set(event.active);
    this.sortDirection.set(event.direction || 'asc');
    this.pageIndex.set(0);
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  openCreate(): void {
    this.openFormDialog({ mode: 'create' });
  }

  openEdit(contenedor: Contenedor): void {
    this.openFormDialog({ mode: 'edit', contenedor });
  }

  confirmDelete(contenedor: Contenedor): void {
    const identifier = `${contenedor.prefijo ?? ''}${contenedor.numero ?? ''}`.trim();
    const label = identifier
      ? `el contenedor ${identifier} (ID ${contenedor.id})`
      : `el contenedor con ID ${contenedor.id}`;

    const data: ConfirmDialogData = {
      title: 'Eliminar contenedor',
      message: `¿Estás seguro de eliminar ${label}? Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      cancelText: 'Cancelar',
      variant: 'danger',
      icon: 'delete_outline',
    };

    this.dialog
      .open(ConfirmDialog, { width: '440px', maxWidth: '94vw', data })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.delete(contenedor.id);
        }
      });
  }

  private openFormDialog(data: ContenedorFormDialogData): void {
    this.dialog
      .open(ContenedorFormDialog, {
        width: '640px',
        maxWidth: '94vw',
        data,
        autoFocus: 'first-tabbable',
        restoreFocus: false,
      })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.load();
        }
      });
  }

  private delete(id: number): void {
    this.deletingId.set(id);
    this.service
      .delete(id)
      .pipe(finalize(() => this.deletingId.set(null)))
      .subscribe({
        next: () => {
          this.notifications.success('Contenedor eliminado correctamente.');
          this.load();
        },
      });
  }

  private clampPage(): void {
    const totalPages = Math.max(1, Math.ceil(this.filtered().length / this.pageSize()));
    if (this.pageIndex() > totalPages - 1) {
      this.pageIndex.set(totalPages - 1);
    }
  }

  private sortValue(contenedor: Contenedor, column: string): unknown {
    switch (column) {
      case 'id':
        return contenedor.id;
      case 'prefijo':
        return contenedor.prefijo;
      case 'numero':
        return contenedor.numero;
      case 'digitoControl':
        return contenedor.digitoControl;
      case 'idNaviera':
        return contenedor.idNaviera;
      case 'fechaFabricacion':
        return contenedor.fechaFabricacion ? new Date(contenedor.fechaFabricacion).getTime() : null;
      case 'tara':
        return contenedor.tara;
      default:
        return null;
    }
  }

  private compareValues(a: unknown, b: unknown): number {
    const aEmpty = a === null || a === undefined || a === '';
    const bEmpty = b === null || b === undefined || b === '';
    if (aEmpty && bEmpty) {
      return 0;
    }
    if (aEmpty) {
      return 1;
    }
    if (bEmpty) {
      return -1;
    }
    if (typeof a === 'number' && typeof b === 'number') {
      return a - b;
    }
    return String(a).localeCompare(String(b), 'es', { numeric: true, sensitivity: 'base' });
  }
}
