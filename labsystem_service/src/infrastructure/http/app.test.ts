import { afterEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { loadAppConfig } from '../../config/app-config';
import { createContainer } from '../../container';
import { buildApp } from './app';

let app: FastifyInstance | null = null;

afterEach(async () => {
  await app?.close();
  app = null;
});

function testConfig() {
  return loadAppConfig({
    ...process.env,
    NODE_ENV: 'test',
    DATABASE_MODE: 'memory',
    AUTH_ENABLED: 'false',
  });
}

describe('LabSystem API', () => {
  it('autentica o administrador e emite uma sessão JWT', async () => {
    const config = testConfig();
    app = await buildApp(config, createContainer(config));
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'admin@labsystem.local', password: 'LabSystem@2026' },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().data.accessToken).toEqual(expect.any(String));
    expect(response.json().data.user.roles).toContain('ADMIN');
  });

  it('rejeita credenciais inválidas', async () => {
    const config = testConfig();
    app = await buildApp(config, createContainer(config));
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'admin@labsystem.local', password: 'senha-incorreta' },
    });

    expect(response.statusCode).toBe(401);
  });

  it('protege as amostras e aceita o token emitido pelo login', async () => {
    const config = loadAppConfig({
      ...process.env,
      NODE_ENV: 'test',
      DATABASE_MODE: 'memory',
      AUTH_ENABLED: 'true',
      JWT_SECRET: 'test-jwt-secret-with-at-least-32-characters',
    });
    app = await buildApp(config, createContainer(config));

    const unauthorized = await app.inject({ method: 'GET', url: '/api/v1/samples' });
    expect(unauthorized.statusCode).toBe(401);

    const login = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'admin@labsystem.local', password: 'LabSystem@2026' },
    });
    const token = login.json().data.accessToken as string;
    const authorized = await app.inject({
      method: 'GET',
      url: '/api/v1/samples',
      headers: { authorization: `Bearer ${token}` },
    });

    expect(authorized.statusCode).toBe(200);
  });

  it('executa o vertical slice de coleta e triagem', async () => {
    const config = testConfig();
    app = await buildApp(config, createContainer(config));
    const createResponse = await app.inject({
      method: 'POST',
      url: '/api/v1/samples',
      payload: {
        serviceOrderId: '10000000-0000-4000-8000-000000000001',
        sealNumber: 'SEAL-API-001',
        productCode: 'DIESEL-S10',
        device: {
          deviceId: 'device-1',
          appVersion: '1.0.0',
          capturedAtDevice: '2026-07-15T10:00:00-03:00',
          timeZone: 'America/Sao_Paulo',
          location: { latitude: -23.96, longitude: -46.33, accuracyMeters: 8 },
        },
      },
    });
    expect(createResponse.statusCode).toBe(201);
    const sampleId = createResponse.json().data.id as string;
    const triageResponse = await app.inject({
      method: 'POST',
      url: `/api/v1/samples/${sampleId}/triage`,
      payload: {
        sealMatches: true,
        containerIntact: true,
        sufficientVolume: true,
        reason: null,
      },
    });
    expect(triageResponse.statusCode).toBe(200);
    expect(triageResponse.json().data.status).toBe('ACCEPTED');
    const timelineResponse = await app.inject({
      method: 'GET',
      url: `/api/v1/samples/${sampleId}/timeline`,
    });
    expect(timelineResponse.json().data).toHaveLength(3);
  });

  it('aceita o número comercial da ordem de serviço', async () => {
    const config = testConfig();
    app = await buildApp(config, createContainer(config));
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/samples',
      payload: {
        serviceOrderId: '1',
        sealNumber: 'SEAL-API-002',
        productCode: 'DIESEL',
        device: {
          deviceId: 'device-1',
          appVersion: '1.0.0',
          capturedAtDevice: '2026-07-15T10:00:00-03:00',
          timeZone: 'America/Sao_Paulo',
          location: { latitude: -23.96, longitude: -46.33, accuracyMeters: 68 },
        },
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json().data.serviceOrderId).toBe('1');
  });

  it('exige motivo quando existe não conformidade', async () => {
    const config = testConfig();
    app = await buildApp(config, createContainer(config));
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/samples/00000000-0000-4000-8000-000000000001/triage',
      payload: {
        sealMatches: false,
        containerIntact: true,
        sufficientVolume: true,
        reason: null,
      },
    });
    expect(response.statusCode).toBe(422);
  });
});
