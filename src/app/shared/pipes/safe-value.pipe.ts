import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'safeValue' })
export class SafeValuePipe implements PipeTransform {
  transform(value: unknown, fallback = '—'): string {
    if (value === null || value === undefined) {
      return fallback;
    }
    const text = String(value).trim();
    return text.length > 0 ? text : fallback;
  }
}
