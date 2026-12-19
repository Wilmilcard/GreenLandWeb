import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { finalize } from 'rxjs';
import { SafeValuePipe } from '../../shared/pipes/safe-value.pipe';
import { Contenedor } from '../contenedores/models/contenedor.model';
import { ContenedorService } from '../contenedores/services/contenedor.service';

@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink,
    DatePipe,
    DecimalPipe,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    SafeValuePipe,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private readonly service = inject(ContenedorService);

  readonly contenedores = signal<Contenedor[]>([]);
  readonly loading = signal(false);
  readonly loadError = signal<string | null>(null);

  readonly totalContenedores = computed(() => this.contenedores().length);

  readonly totalNavieras = computed(() => {
    const ids = this.contenedores()
      .map((c) => c.idNaviera)
      .filter((id): id is number => id !== null && id !== undefined);
    return new Set(ids).size;
  });

  readonly latestFabrication = computed<Date | null>(() => {
    const timestamps = this.contenedores()
      .map((c) => (c.fechaFabricacion ? new Date(c.fechaFabricacion).getTime() : Number.NaN))
      .filter((time) => !Number.isNaN(time));
    return timestamps.length > 0 ? new Date(Math.max(...timestamps)) : null;
  });

  readonly latestFabricationLabel = computed(() => {
    const date = this.latestFabrication();
    if (!date) {
      return 'Sin registros';
    }
    return new Intl.DateTimeFormat('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  });

  readonly recentContenedores = computed(() => {
    return [...this.contenedores()]
      .filter((c) => !!c.fechaFabricacion)
      .sort(
        (a, b) =>
          new Date(b.fechaFabricacion as string).getTime() -
          new Date(a.fechaFabricacion as string).getTime(),
      )
      .slice(0, 5);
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
        next: (data) => this.contenedores.set(data ?? []),
        error: () => this.loadError.set('No se pudo conectar con la API para calcular los indicadores.'),
      });
  }
}
