import {
  ChartNoAxesColumn,
  CircleAlert,
  LibraryBig,
  ShieldCheck,
} from 'lucide-react';
import { PageHeading } from '../components/PageHeading';
import type { HealthResponse, SummaryResponse } from '../types';

type MonitorPageProps = {
  health: HealthResponse | null;
  summary: SummaryResponse | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
};

function statusLabel(isAvailable: boolean | undefined) {
  if (isAvailable === undefined) return 'Aguardando verificação';
  return isAvailable ? 'Operacional' : 'Indisponível';
}

export function MonitorPage({
  health,
  summary,
  loading,
  error,
  onRefresh,
}: MonitorPageProps) {
  const apiAvailable = health ? health.api === 'up' : undefined;
  const databaseAvailable = health
    ? health.database === 'up'
    : undefined;

  return (
    <PageHeading
      title="Monitoramento"
      description="Estado da API, do banco e indicadores do acervo."
      action={loading ? 'Atualizando...' : 'Atualizar'}
      onAction={onRefresh}
    >
      {error && (
        <p className="api-error" role="alert">
          {error}
        </p>
      )}
      <div className="monitor-grid">
        <div className="monitor-card">
          <ShieldCheck />
          <strong>API</strong>
          <span
            className={
              apiAvailable === undefined
                ? ''
                : apiAvailable
                  ? 'healthy'
                  : 'unhealthy'
            }
          >
            {statusLabel(apiAvailable)}
          </span>
          <small>
            {health
              ? `Latência ${health.databaseLatencyMs} ms`
              : 'GET /api/health'}
          </small>
        </div>
        <div className="monitor-card">
          <LibraryBig />
          <strong>Banco de dados</strong>
          <span
            className={
              databaseAvailable === undefined
                ? ''
                : databaseAvailable
                  ? 'healthy'
                  : 'unhealthy'
            }
          >
            {statusLabel(databaseAvailable)}
          </span>
          <small>
            {health
              ? `Uptime da API: ${Math.floor(health.uptimeSeconds / 60)} min`
              : 'PostgreSQL'}
          </small>
        </div>
        <div className="monitor-card">
          <ChartNoAxesColumn />
          <strong>Acervo e empréstimos</strong>
          <span className="healthy">
            {summary ? `${summary.books.titles} títulos` : 'Aguardando dados'}
          </span>
          <small>
            {summary
              ? `${summary.loans.active} empréstimos em aberto · ${summary.loans.overdue} atrasados`
              : 'GET /api/reports/summary'}
          </small>
        </div>
        <div className="panel monitor-note">
          <CircleAlert />
          <div>
            <h3>Resumo do acervo</h3>
            <p>
              {summary
                ? `${summary.books.copies} exemplares no total, ${summary.books.availableCopies} disponíveis e ${summary.books.borrowedCopies} emprestados.`
                : loading
                  ? 'Carregando indicadores...'
                  : 'Os indicadores não estão disponíveis.'}
            </p>
            {health && (
              <p>
                Última verificação: {new Date(health.timestamp).toLocaleString()}
              </p>
            )}
          </div>
        </div>
      </div>
    </PageHeading>
  );
}
