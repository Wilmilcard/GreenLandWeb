import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Observable, finalize } from 'rxjs';
import { NotificationService } from '../../../../core/services/notification.service';
import { Contenedor, ContenedorRequest } from '../../models/contenedor.model';
import { ContenedorService } from '../../services/contenedor.service';

export interface ContenedorFormDialogData {
  mode: 'create' | 'edit';
  contenedor?: Contenedor;
}

type FieldName = 'prefijo' | 'numero' | 'digitoControl' | 'idNaviera' | 'fechaFabricacion' | 'tara';

@Component({
  selector: 'app-contenedor-form-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './contenedor-form-dialog.html',
  styleUrl: './contenedor-form-dialog.scss',
})
export class ContenedorFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<ContenedorFormDialog, boolean>);
  private readonly service = inject(ContenedorService);
  private readonly notifications = inject(NotificationService);
  readonly data = inject<ContenedorFormDialogData>(MAT_DIALOG_DATA);

  saving = false;

  readonly form = this.fb.nonNullable.group({
    prefijo: ['', [Validators.maxLength(5)]],
    numero: ['', [Validators.maxLength(15)]],
    digitoControl: ['', [Validators.maxLength(1)]],
    idNaviera: [null as number | null, [Validators.pattern(/^\d+$/)]],
    fechaFabricacion: [''],
    tara: [null as number | null, [Validators.min(0), Validators.pattern(/^\d+(\.\d+)?$/)]],
  });

  readonly maxLengths: Partial<Record<FieldName, number>> = {
    prefijo: 5,
    numero: 15,
    digitoControl: 1,
  };

  constructor() {
    if (this.data.mode === 'edit' && this.data.contenedor) {
      const c = this.data.contenedor;
      this.form.patchValue({
        prefijo: c.prefijo ?? '',
        numero: c.numero ?? '',
        digitoControl: c.digitoControl ?? '',
        idNaviera: c.idNaviera,
        fechaFabricacion: c.fechaFabricacion ? c.fechaFabricacion.slice(0, 10) : '',
        tara: c.tara,
      });
    }
  }

  get isEdit(): boolean {
    return this.data.mode === 'edit';
  }

  showError(field: FieldName): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  errorMessage(field: FieldName): string {
    const control = this.form.get(field);
    if (!control) {
      return '';
    }
    if (control.hasError('maxlength')) {
      const max = this.maxLengths[field] ?? control.getError('maxlength')?.requiredLength;
      return `Máximo ${max} caracteres.`;
    }
    if (field === 'idNaviera') {
      return 'Ingresa un ID numérico entero.';
    }
    if (field === 'tara') {
      if (control.hasError('min')) {
        return 'La tara no puede ser negativa.';
      }
      return 'Ingresa un valor decimal válido (ej. 2200.50).';
    }
    return 'Valor inválido.';
  }

  cancel(): void {
    this.dialogRef.close(false);
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving) {
      return;
    }

    const request = this.buildRequest();
    this.saving = true;

    const operation$: Observable<unknown> = this.isEdit
      ? this.service.update(this.data.contenedor!.id, request)
      : this.service.create(request);

    operation$
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: () => {
          this.notifications.success(
            this.isEdit
              ? 'Contenedor actualizado correctamente.'
              : 'Contenedor creado correctamente.',
          );
          this.dialogRef.close(true);
        },
      });
  }

  private buildRequest(): ContenedorRequest {
    const value = this.form.getRawValue();
    const normalizeText = (text: string): string | null => {
      const trimmed = text.trim();
      return trimmed.length > 0 ? trimmed : null;
    };
    const toNumber = (value: number | null): number | null =>
      value === null || value === undefined || (value as unknown) === '' ? null : Number(value);

    return {
      prefijo: normalizeText(value.prefijo),
      numero: normalizeText(value.numero),
      digitoControl: normalizeText(value.digitoControl),
      idNaviera: toNumber(value.idNaviera),
      fechaFabricacion: value.fechaFabricacion ? `${value.fechaFabricacion}T00:00:00` : null,
      tara: toNumber(value.tara),
    };
  }
}
