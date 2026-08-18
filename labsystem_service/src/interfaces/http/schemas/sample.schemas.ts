import { z } from 'zod';

export const CreateSampleSchema = z.object({
  serviceOrderId: z
    .string()
    .trim()
    .min(1, 'Informe a ordem de serviço')
    .max(80, 'A ordem de serviço deve ter no máximo 80 caracteres')
    .regex(
      /^[A-Za-z0-9._/-]+$/,
      'A ordem de serviço deve conter apenas letras, números, ponto, hífen, barra ou sublinhado',
    ),
  sealNumber: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[A-Z0-9-]+$/),
  productCode: z.string().trim().min(1).max(80),
  device: z.object({
    deviceId: z.string().trim().min(1).max(200),
    appVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
    capturedAtDevice: z.iso.datetime({ offset: true }),
    timeZone: z.string().trim().min(1).max(80),
    location: z.object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      accuracyMeters: z.number().min(0).max(100_000),
    }),
  }),
});

export const TriageSchema = z
  .object({
    sealMatches: z.boolean(),
    containerIntact: z.boolean(),
    sufficientVolume: z.boolean(),
    reason: z.string().trim().min(3).max(500).nullable().default(null),
  })
  .superRefine((value, context) => {
    const hasNonConformity =
      !value.sealMatches || !value.containerIntact || !value.sufficientVolume;
    if (hasNonConformity && !value.reason) {
      context.addIssue({
        code: 'custom',
        path: ['reason'],
        message: 'Motivo é obrigatório quando existe não conformidade',
      });
    }
  });

export const SampleIdParamsSchema = z.object({ sampleId: z.string().uuid() });

export type CreateSampleRequest = z.infer<typeof CreateSampleSchema>;
export type TriageRequest = z.infer<typeof TriageSchema>;
