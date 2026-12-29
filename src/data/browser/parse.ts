import type { z } from 'zod';

export function parseModules<T>(
  modules: Record<string, unknown>,
  schema: z.ZodType<T>
): T[] {
  return Object.values(modules).map(record => {
    const result = schema.safeParse(record);
    if (!result.success) {
      throw new Error('Invalid published browser content record');
    }
    return result.data;
  });
}
