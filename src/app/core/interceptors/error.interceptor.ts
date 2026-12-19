import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';

const VALIDATION_ERROR_KEYS: Record<string, string> = {
  prefijo: 'Prefijo',
  numero: 'Número',
  digitoControl: 'Dígito de control',
  idNaviera: 'ID Naviera',
  fechaFabricacion: 'Fecha de fabricación',
  tara: 'Tara',
};

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notifications = inject(NotificationService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        notifications.error(resolveHttpError(error));
      } else {
        notifications.error('Ocurrió un error inesperado. Intenta nuevamente.');
      }
      return throwError(() => error);
    }),
  );
};

function resolveHttpError(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'No se pudo conectar con el servidor. Verifica que la API esté en ejecución.';
  }

  const body = error.error as Record<string, unknown> | string | null;

  if (error.status === 400) {
    return extractValidationMessage(body) ?? 'Los datos enviados no son válidos. Revisa el formulario.';
  }

  if (error.status === 404) {
    return extractMessage(body) ?? 'El registro solicitado no fue encontrado.';
  }

  if (error.status >= 500) {
    return extractMessage(body) ?? 'Ocurrió un error interno en el servidor. Intenta nuevamente más tarde.';
  }

  if (error.status === 401 || error.status === 403) {
    return 'No tienes permisos para realizar esta operación.';
  }

  return extractMessage(body) ?? 'No se pudo completar la solicitud. Intenta nuevamente.';
}

function extractValidationMessage(body: Record<string, unknown> | string | null): string | null {
  if (!body || typeof body === 'string') {
    return null;
  }

  const errors = body['errors'];
  if (errors && typeof errors === 'object') {
    const messages: string[] = [];
    for (const [field, value] of Object.entries(errors as Record<string, unknown>)) {
      const key = Object.keys(VALIDATION_ERROR_KEYS).find(
        (candidate) => candidate.toLowerCase() === field.toLowerCase(),
      );
      const label = key ? VALIDATION_ERROR_KEYS[key] : field;
      const detail = Array.isArray(value) ? value.join(' ') : String(value);
      messages.push(`${label}: ${detail}`);
    }
    if (messages.length > 0) {
      return messages.join(' | ');
    }
  }

  return extractMessage(body);
}

function extractMessage(body: Record<string, unknown> | string | null): string | null {
  if (!body) {
    return null;
  }
  if (typeof body === 'string') {
    return body.trim() || null;
  }
  for (const key of ['message', 'Message', 'detail', 'title', 'error']) {
    const value = body[key];
    if (typeof value === 'string' && value.trim()) {
      return value;
    }
  }
  return null;
}
