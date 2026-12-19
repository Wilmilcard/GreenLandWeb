import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly duration = 4500;

  constructor(private readonly snackBar: MatSnackBar) {}

  success(message: string): void {
    this.open(message, 'gl-snackbar--success');
  }

  error(message: string): void {
    this.open(message, 'gl-snackbar--error');
  }

  info(message: string): void {
    this.open(message, 'gl-snackbar--info');
  }

  private open(message: string, panelClass: string): void {
    this.snackBar.open(message, 'Cerrar', {
      duration: this.duration,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      panelClass: ['gl-snackbar', panelClass],
    });
  }
}
