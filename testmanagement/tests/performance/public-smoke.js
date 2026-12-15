import http from 'k6/http';
import { check } from 'k6';
import execution from 'k6/execution';

const base = __ENV.QA_HTTP_ORIGIN ?? 'http://127.0.0.1:3100';
if (!/^http:\/\/127\.0\.0\.1:[1-9][0-9]{0,4}$/.test(base)) {
  throw new Error('Use an isolated QA server on loopback.');
}

export const options = {
  scenarios: {
    health: {
      executor: 'ramping-arrival-rate',
      startRate: 1,
      timeUnit: '1s',
      preAllocatedVUs: 5,
      stages: [
        { duration: '5s', target: 2 },
        { duration: '10s', target: 5 },
        { duration: '10s', target: 10 },
      ],
    },
    login: {
      executor: 'constant-arrival-rate',
      rate: 2,
      timeUnit: '1s',
      duration: '25s',
      preAllocatedVUs: 5,
    },
  },
  summaryTrendStats: ['min', 'med', 'p(95)', 'p(99)', 'max'],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    checks: ['rate==1'],
    dropped_iterations: ['count==0'],
  },
  discardResponseBodies: true,
};

export default function () {
  const path =
    __ENV.QA_BACKEND_READY === 'true'
      ? '/health/ready'
      : execution.scenario.name === 'health'
        ? '/api/health'
        : '/login';
  const response = http.get(base + path, { redirects: 0, timeout: '5s', tags: { name: path } });
  check(response, { 'HTTP 200': (result) => result.status === 200 });
}
