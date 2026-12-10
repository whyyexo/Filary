import { z } from "zod";

export const collectSchema = z.object({
  visitorId: z.string().min(8).max(128),
  sessionId: z.string().min(8).max(128),
  events: z
    .array(
      z.object({
        name: z.string().min(1).max(64),
        path: z.string().max(2048).optional(),
        referrer: z.string().max(2048).optional(),
        title: z.string().max(512).optional(),
        ts: z.number().optional(),
        properties: z.record(z.unknown()).optional(),
      })
    )
    .min(1)
    .max(40),
  userId: z.string().max(128).optional(),
  email: z.string().max(320).optional(),
  // passthrough keeps projectId / campaign / device blobs from any host app
  context: z
    .object({
      userAgent: z.string().max(512).optional(),
      language: z.string().max(32).optional(),
      timezone: z.string().max(64).optional(),
      screen: z.record(z.unknown()).optional(),
      utm: z
        .object({
          source: z.string().optional(),
          medium: z.string().optional(),
          campaign: z.string().optional(),
          term: z.string().optional(),
          content: z.string().optional(),
        })
        .optional(),
      landingPath: z.string().max(2048).optional(),
      projectId: z.string().max(64).optional(),
      campaign: z.record(z.unknown()).optional(),
    })
    .passthrough()
    .optional(),
  signals: z
    .object({
      fillMs: z.number().optional(),
      honeypot: z.string().max(256).optional(),
      hasPointer: z.boolean().optional(),
      webdriver: z.boolean().optional(),
      headlessHints: z.number().optional(),
    })
    .optional(),
});

export const authSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(320),
  password: z.string().min(8).max(128),
  mode: z.enum(["login", "signup"]),
  visitorId: z.string().min(8).max(128),
  sessionId: z.string().min(8).max(128),
  challengeToken: z.string().max(256).optional(),
  betaCode: z.string().trim().max(64).optional(),
  signals: z
    .object({
      fillMs: z.number().optional(),
      honeypot: z.string().max(256).optional(),
      hasPointer: z.boolean().optional(),
      webdriver: z.boolean().optional(),
      headlessHints: z.number().optional(),
    })
    .optional(),
});
