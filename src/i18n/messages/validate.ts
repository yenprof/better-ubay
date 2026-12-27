function collectStrings(
  value: unknown,
  prefix: string,
  result: Map<string, string>
): void {
  if (typeof value === 'string') {
    result.set(prefix, value);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      collectStrings(item, `${prefix}[${index}]`, result)
    );
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const nextPrefix = prefix ? `${prefix}.${key}` : key;
      collectStrings(child, nextPrefix, result);
    }
    return;
  }
  throw new Error(`Unsupported message value at ${prefix || '<root>'}`);
}

export function validateMessages(reference: unknown, candidate: unknown): void {
  const referenceStrings = new Map<string, string>();
  const candidateStrings = new Map<string, string>();
  collectStrings(reference, '', referenceStrings);
  collectStrings(candidate, '', candidateStrings);

  const missing = Array.from(referenceStrings.keys()).filter(
    key => !candidateStrings.has(key)
  );
  const extra = Array.from(candidateStrings.keys()).filter(
    key => !referenceStrings.has(key)
  );
  const empty = [
    ...Array.from(referenceStrings.entries())
      .filter(([, value]) => value.trim() === '')
      .map(([key]) => `en:${key}`),
    ...Array.from(candidateStrings.entries())
      .filter(([, value]) => value.trim() === '')
      .map(([key]) => `ceb:${key}`),
  ];

  function placeholders(value: string): string {
    return Array.from(value.matchAll(/\{(\w+)\}/g), match => match[1])
      .sort()
      .join(',');
  }

  const placeholderMismatch = Array.from(referenceStrings.entries())
    .filter(([key, value]) => {
      const translated = candidateStrings.get(key);
      return (
        translated !== undefined &&
        placeholders(value) !== placeholders(translated)
      );
    })
    .map(([key]) => key);

  if (
    missing.length > 0 ||
    extra.length > 0 ||
    empty.length > 0 ||
    placeholderMismatch.length > 0
  ) {
    const details = [
      missing.length > 0 ? `missing keys: ${missing.join(', ')}` : null,
      extra.length > 0 ? `extra keys: ${extra.join(', ')}` : null,
      empty.length > 0 ? `empty messages: ${empty.join(', ')}` : null,
      placeholderMismatch.length > 0
        ? `placeholder mismatches: ${placeholderMismatch.join(', ')}`
        : null,
    ].filter((detail): detail is string => detail !== null);
    throw new Error(`Invalid message catalogs: ${details.join('; ')}`);
  }
}
