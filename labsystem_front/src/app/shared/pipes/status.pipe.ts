import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'status',
  standalone: true,
})
export class StatusPipe implements PipeTransform {
  transform(value: string): string {
    const statusMap: Record<string, string> = {
      PLANNED: 'Planejada',
      COLLECTING: 'Em coleta',
      COLETADA: 'Coletada',
      COLLECTED: 'Coletada',
      IN_TRANSIT: 'Em trânsito',
      IN_TRIAGE: 'Em triagem',
      ACCEPTED: 'Aceita',
      QUARANTINED: 'Em quarentena',
      REJECTED: 'Rejeitada',
      RECEIVED_BY_LAB: 'Recebida no laboratório',
      IN_ANALYSIS: 'Em análise',
      WAITING_REVIEW: 'Aguardando revisão',
      RELEASED: 'Liberada',
      ARCHIVED: 'Arquivada',
      CANCELLED: 'Cancelada',
      RECEBIDA_TRIAGEM: 'Recebida na Triagem',
      APROVADA_TRIAGEM: 'Aprovada na Triagem',
      REJEITADA_TRIAGEM: 'Rejeitada na Triagem',
      RECEBIDA_LAB: 'Recebida no Laboratório',
      EM_ANALISE: 'Em Análise',
      CONCLUIDA: 'Concluída',
      CANCELADA: 'Cancelada',
    };
    return statusMap[value] || value;
  }
}
