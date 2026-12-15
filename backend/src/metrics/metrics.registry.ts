import { collectDefaultMetrics, Histogram, Registry } from 'prom-client';

// Registro próprio (e não o global do prom-client), para os testes criarem módulos
// sem registrar as mesmas métricas duas vezes.
export const metricsRegistry = new Registry();
metricsRegistry.setDefaultLabels({ app: 'nyxbook-api' });

// CPU, memória, heap, event loop, GC e handles abertos do processo Node.
collectDefaultMetrics({ register: metricsRegistry });

// Uma amostra por resposta. "route" é o padrão da rota (ex.: /api/books/:id),
// não a URL recebida, para não criar uma série por id.
export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duração das requisições HTTP da API, por método, rota e status',
  labelNames: ['method', 'route', 'status_code'] as const,
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [metricsRegistry],
});
