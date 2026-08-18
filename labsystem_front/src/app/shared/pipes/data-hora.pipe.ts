import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'dataHora',
  standalone: true,
})
export class DataHoraPipe implements PipeTransform {
  transform(value: string | Date): string {
    const date = typeof value === 'string' ? new Date(value) : value;
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
      timeZone: 'America/Sao_Paulo',
    }).format(date);
  }
}
