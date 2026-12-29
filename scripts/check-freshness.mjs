import { appendFile, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

const collections = [
  'emergency',
  'services',
  'officials',
  'barangays',
  'offices',
  'documents',
  'notices',
];

function parseOptions(argv) {
  const options = {
    root: process.cwd(),
    today: new Date().toISOString().slice(0, 10),
    windowDays: 30,
    failOn: 'overdue',
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (
      arg !== '--root' &&
      arg !== '--today' &&
      arg !== '--window-days' &&
      arg !== '--fail-on'
    ) {
      throw new Error(`Unknown argument "${arg}".`);
    }
    const value = argv[index + 1];
    if (value === undefined) {
      throw new Error(`Missing value for ${arg}.`);
    }
    index += 1;
    if (arg === '--root') options.root = value;
    if (arg === '--today') options.today = value;
    if (arg === '--window-days') options.windowDays = Number(value);
    if (arg === '--fail-on') options.failOn = value;
  }

  const todayTimestamp = Date.parse(`${options.today}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(options.today) ||
    !Number.isFinite(todayTimestamp) ||
    new Date(todayTimestamp).toISOString().slice(0, 10) !== options.today
  ) {
    throw new Error('--today must be a valid YYYY-MM-DD date.');
  }
  if (!Number.isInteger(options.windowDays) || options.windowDays < 0) {
    throw new Error('--window-days must be a non-negative integer.');
  }
  if (!['overdue', 'due-soon', 'never'].includes(options.failOn)) {
    throw new Error('--fail-on must be overdue, due-soon, or never.');
  }
  return options;
}

async function collectRecords(root) {
  const records = [];
  const invalid = [];

  for (const collection of collections) {
    const directory = join(root, 'content', collection);
    let names;
    try {
      names = await readdir(directory);
    } catch (error) {
      if (error && error.code === 'ENOENT') continue;
      throw error;
    }

    for (const name of names.filter(name => name.endsWith('.json')).sort()) {
      let record;
      try {
        const text = await readFile(join(directory, name), 'utf8');
        record = JSON.parse(text);
      } catch (error) {
        invalid.push(
          `${collection}/${name}: cannot read JSON (${error instanceof Error ? error.message : String(error)})`
        );
        continue;
      }
      if (
        typeof record !== 'object' ||
        record === null ||
        Array.isArray(record)
      ) {
        invalid.push(`${collection}/${name}: record is not a JSON object`);
        continue;
      }
      if (
        record.status !== 'published' ||
        (record.supersededBy !== null && record.supersededBy !== undefined)
      ) {
        continue;
      }

      const id =
        typeof record.id === 'string' && record.id.length > 0
          ? record.id
          : name.replace(/\.json$/, '');
      const lastReviewed =
        typeof record.lastReviewed === 'string'
          ? Date.parse(record.lastReviewed)
          : Number.NaN;
      const reviewEveryDays = record.reviewEveryDays;
      if (
        !Number.isFinite(lastReviewed) ||
        !Number.isInteger(reviewEveryDays) ||
        reviewEveryDays <= 0
      ) {
        invalid.push(
          `${collection}/${id}: published record needs valid lastReviewed and reviewEveryDays`
        );
        continue;
      }

      const reviewedDate = new Date(lastReviewed).toISOString().slice(0, 10);
      const dueDate = new Date(
        lastReviewed + reviewEveryDays * MILLISECONDS_PER_DAY
      )
        .toISOString()
        .slice(0, 10);
      records.push({
        collection,
        id,
        reviewedDate,
        dueDate,
        lastReviewed,
      });
    }
  }

  return { records, invalid };
}

function annotate(records, today, windowDays) {
  const todayTimestamp = Date.parse(`${today}T00:00:00.000Z`);
  return records.map(record => {
    const dueTimestamp = Date.parse(`${record.dueDate}T00:00:00.000Z`);
    const dayDelta = Math.round(
      (dueTimestamp - todayTimestamp) / MILLISECONDS_PER_DAY
    );
    if (dayDelta < 0) {
      return { ...record, status: 'overdue', dayDelta };
    }
    if (dayDelta <= windowDays) {
      return { ...record, status: 'due-soon', dayDelta };
    }
    return { ...record, status: 'upcoming', dayDelta };
  });
}

function compareDue(first, second) {
  return (
    first.dueDate.localeCompare(second.dueDate) ||
    first.collection.localeCompare(second.collection) ||
    first.id.localeCompare(second.id)
  );
}

async function main() {
  const options = parseOptions(process.argv.slice(2));
  const { records, invalid } = await collectRecords(options.root);
  const annotated = annotate(records, options.today, options.windowDays).sort(
    compareDue
  );
  const overdue = annotated.filter(record => record.status === 'overdue');
  const dueSoon = annotated.filter(record => record.status === 'due-soon');
  const upcoming = annotated.filter(record => record.status === 'upcoming');

  const lines = [
    `Content freshness report (${options.today}, warning window: ${options.windowDays} days)`,
    `Published records: ${annotated.length}`,
    `Overdue: ${overdue.length}`,
    `Due soon: ${dueSoon.length}`,
  ];

  const next = [...dueSoon, ...upcoming].sort(compareDue)[0];
  if (next) {
    lines.push(
      `Next review: ${next.collection}/${next.id} due ${next.dueDate} (in ${next.dayDelta} day(s))`
    );
  }

  lines.push('', 'By collection:');
  for (const collection of collections) {
    const rows = annotated.filter(record => record.collection === collection);
    const collectionOverdue = rows.filter(
      record => record.status === 'overdue'
    ).length;
    const collectionDueSoon = rows.filter(
      record => record.status === 'due-soon'
    ).length;
    lines.push(
      `  ${collection}: ${rows.length} published, ${collectionOverdue} overdue, ${collectionDueSoon} due soon`
    );
  }

  if (overdue.length > 0) {
    lines.push('', 'Overdue:');
    for (const record of overdue) {
      lines.push(
        `  OVERDUE ${record.collection}/${record.id} (reviewed ${record.reviewedDate}, due ${record.dueDate}, ${Math.abs(record.dayDelta)} day(s) overdue)`
      );
    }
  }

  if (dueSoon.length > 0) {
    lines.push('', `Due within ${options.windowDays} days:`);
    for (const record of dueSoon) {
      lines.push(
        `  DUE SOON ${record.collection}/${record.id} (reviewed ${record.reviewedDate}, due ${record.dueDate}, in ${record.dayDelta} day(s))`
      );
    }
  }

  if (invalid.length > 0) {
    lines.push('', 'Invalid review metadata:');
    for (const message of invalid) {
      lines.push(`  INVALID ${message}`);
    }
  }

  const output = `${lines.join('\n')}\n`;
  process.stdout.write(output);
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (summaryPath) {
    await appendFile(summaryPath, `${output}\n`);
  }

  const failures = [];
  if (invalid.length > 0) {
    failures.push(`${invalid.length} record(s) with invalid review metadata`);
  }
  if (overdue.length > 0 && options.failOn !== 'never') {
    failures.push(`${overdue.length} overdue published record(s)`);
  }
  if (dueSoon.length > 0 && options.failOn === 'due-soon') {
    failures.push(`${dueSoon.length} record(s) due within ${options.windowDays} days`);
  }

  if (failures.length > 0) {
    console.error(`Freshness check failed: ${failures.join('; ')}.`);
    process.exitCode = 1;
    return;
  }

  if (overdue.length > 0) {
    console.log(
      `Freshness report complete: ${overdue.length} overdue published record(s) reported (--fail-on ${options.failOn}).`
    );
    return;
  }
  if (dueSoon.length > 0) {
    console.log(
      `Freshness check passed: no published records overdue; ${dueSoon.length} due within ${options.windowDays} days.`
    );
    return;
  }
  console.log('Freshness check passed: no published records overdue.');
}

await main();
