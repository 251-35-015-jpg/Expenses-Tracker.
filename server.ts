import express from 'express';
import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Utilities',
  'Entertainment',
  'Health',
  'Education',
  'Other',
] as const;

type ExpenseCategory = (typeof ALLOWED_CATEGORIES)[number];

interface ExpenseRecord {
  id: number;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  note: string;
}

interface ValidatedPayload {
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  note: string;
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.resolve(DATA_DIR, 'expenses.json');

function ensureDataFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

function sortExpenses(list: ExpenseRecord[]): ExpenseRecord[] {
  return [...list].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.id - a.id;
  });
}

function readAllExpenses(): ExpenseRecord[] {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8').trim();
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: ExpenseRecord[] = [];
    for (const item of parsed) {
      if (item && typeof item === 'object') {
        const rec = item as Record<string, unknown>;
        const id = typeof rec.id === 'number' && Number.isFinite(rec.id) ? rec.id : Date.now();
        const checked = validateExpenseInput(rec);
        if (checked.ok) {
          valid.push({ id, ...checked.data });
        }
      }
    }
    return sortExpenses(valid);
  } catch {
    return [];
  }
}

function writeAllExpenses(expenses: ExpenseRecord[]): ExpenseRecord[] {
  ensureDataFile();
  const sorted = sortExpenses(expenses);
  const tempFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(sorted, null, 2), 'utf-8');
  fs.renameSync(tempFile, DATA_FILE);
  return sorted;
}

function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function validateExpenseInput(
  body: unknown
): { ok: true; data: ValidatedPayload } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid expense payload.' };
  }

  const input = body as Record<string, unknown>;
  const rawTitle = typeof input.title === 'string' ? input.title.trim() : '';
  if (!rawTitle) {
    return { ok: false, error: 'Title is required.' };
  }
  if (rawTitle.length > 120) {
    return { ok: false, error: 'Title must be 120 characters or fewer.' };
  }

  const parsedAmount =
    typeof input.amount === 'number'
      ? input.amount
      : typeof input.amount === 'string'
        ? Number.parseFloat(input.amount)
        : Number.NaN;

  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    return { ok: false, error: 'Amount must be a positive number greater than 0.' };
  }
  if (parsedAmount > 100_000_000) {
    return { ok: false, error: 'Amount exceeds the maximum allowed limit.' };
  }
  const amount = Math.round(parsedAmount * 100) / 100;

  const rawCategory = typeof input.category === 'string' ? input.category.trim() : '';
  if (!ALLOWED_CATEGORIES.includes(rawCategory as ExpenseCategory)) {
    return { ok: false, error: 'Please select a valid category.' };
  }

  const rawDate = typeof input.date === 'string' ? input.date.trim() : '';
  if (!isValidDateString(rawDate)) {
    return { ok: false, error: 'Please provide a valid date (YYYY-MM-DD).' };
  }

  const rawNote = typeof input.note === 'string' ? input.note.trim() : '';
  if (rawNote.length > 240) {
    return { ok: false, error: 'Note must be 240 characters or fewer.' };
  }

  return {
    ok: true,
    data: {
      title: rawTitle,
      amount,
      category: rawCategory as ExpenseCategory,
      date: rawDate,
      note: rawNote,
    },
  };
}

function nextUniqueId(existing: ExpenseRecord[]): number {
  const now = Date.now();
  const maxExisting = existing.reduce((max, item) => (item.id > max ? item.id : max), 0);
  return now > maxExisting ? now : maxExisting + 1;
}

function buildSampleExpenses(): ExpenseRecord[] {
  const today = new Date();
  const fmt = (daysAgo: number): string => {
    const dt = new Date(today.getTime() - daysAgo * 86_400_000);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const baseId = Date.now();
  return [
    {
      id: baseId + 1,
      title: 'Weekly grocery & fresh produce',
      amount: 1450.0,
      category: 'Food',
      date: fmt(0),
      note: 'Rice, vegetables, eggs, and cooking oil',
    },
    {
      id: baseId + 2,
      title: 'Metro rail & bus commuter pass',
      amount: 600.0,
      category: 'Transport',
      date: fmt(1),
      note: 'Rapid Pass top-up for daily commute',
    },
    {
      id: baseId + 3,
      title: 'Fiber internet & electricity bill',
      amount: 2250.0,
      category: 'Utilities',
      date: fmt(3),
      note: 'Monthly broadband and utility share',
    },
    {
      id: baseId + 4,
      title: 'Algorithms reference book & stationery',
      amount: 920.0,
      category: 'Education',
      date: fmt(5),
      note: 'University bookstore purchase',
    },
    {
      id: baseId + 5,
      title: 'Lunch & tea with project team',
      amount: 480.0,
      category: 'Food',
      date: fmt(6),
      note: 'Campus canteen group lunch',
    },
    {
      id: baseId + 6,
      title: 'Wireless mouse & desk pad',
      amount: 1150.0,
      category: 'Shopping',
      date: fmt(11),
      note: 'Study desk replacement accessories',
    },
    {
      id: baseId + 7,
      title: 'Pharmacy medicine & vitamins',
      amount: 540.0,
      category: 'Health',
      date: fmt(18),
      note: 'Monthly prescription refill',
    },
    {
      id: baseId + 8,
      title: 'Weekend movie tickets',
      amount: 700.0,
      category: 'Entertainment',
      date: fmt(33),
      note: 'Two evening show seats',
    },
  ];
}

async function startServer(): Promise<void> {
  ensureDataFile();
  const app = express();

  app.use(express.json({ limit: '200kb' }));

  app.get('/api/expenses', (_req, res) => {
    const expenses = readAllExpenses();
    res.json({ expenses });
  });

  app.post('/api/expenses', (req, res) => {
    const checked = validateExpenseInput(req.body);
    if (!checked.ok) {
      res.status(400).json({ error: checked.error });
      return;
    }

    const current = readAllExpenses();
    const created: ExpenseRecord = {
      id: nextUniqueId(current),
      ...checked.data,
    };
    const updated = writeAllExpenses([created, ...current]);
    res.status(201).json({ expense: created, expenses: updated });
  });

  app.put('/api/expenses/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid expense ID.' });
      return;
    }

    const checked = validateExpenseInput(req.body);
    if (!checked.ok) {
      res.status(400).json({ error: checked.error });
      return;
    }

    const current = readAllExpenses();
    const index = current.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Expense record not found.' });
      return;
    }

    const updatedRecord: ExpenseRecord = {
      id,
      ...checked.data,
    };
    const nextList = [...current];
    nextList[index] = updatedRecord;
    const saved = writeAllExpenses(nextList);
    res.json({ expense: updatedRecord, expenses: saved });
  });

  app.delete('/api/expenses/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid expense ID.' });
      return;
    }

    const current = readAllExpenses();
    const exists = current.some((item) => item.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Expense record not found.' });
      return;
    }

    const filtered = current.filter((item) => item.id !== id);
    const saved = writeAllExpenses(filtered);
    res.json({ deletedId: id, expenses: saved });
  });

  app.post('/api/expenses/import', (req, res) => {
    const body = req.body as { expenses?: unknown; mode?: unknown } | unknown;
    const rawItems = Array.isArray(body)
      ? body
      : body && typeof body === 'object' && Array.isArray((body as { expenses?: unknown }).expenses)
        ? (body as { expenses: unknown[] }).expenses
        : null;

    if (!rawItems) {
      res.status(400).json({ error: 'Expected a JSON array of expense records.' });
      return;
    }
    if (rawItems.length > 1000) {
      res.status(400).json({ error: 'Import limit is 1,000 records per batch.' });
      return;
    }

    const imported: ExpenseRecord[] = [];
    let seedId = Date.now();
    for (let i = 0; i < rawItems.length; i++) {
      const checked = validateExpenseInput(rawItems[i]);
      if (!checked.ok) {
        res.status(400).json({ error: `Row ${i + 1}: ${checked.error}` });
        return;
      }
      imported.push({
        id: seedId++,
        ...checked.data,
      });
    }

    const mode =
      body && typeof body === 'object' && (body as { mode?: unknown }).mode === 'replace'
        ? 'replace'
        : 'merge';

    const current = mode === 'replace' ? [] : readAllExpenses();
    const maxCurrentId = current.reduce((m, item) => (item.id > m ? item.id : m), Date.now());
    const normalizedImported = imported.map((item, idx) => ({
      ...item,
      id: maxCurrentId + idx + 1,
    }));
    const saved = writeAllExpenses([...normalizedImported, ...current]);
    res.json({ importedCount: normalizedImported.length, expenses: saved });
  });

  app.post('/api/expenses/seed', (_req, res) => {
    const current = readAllExpenses();
    if (current.length > 0) {
      res.json({ expenses: current });
      return;
    }
    const samples = buildSampleExpenses();
    const saved = writeAllExpenses(samples);
    res.status(201).json({ expenses: saved });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*splat', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Expenses Tracker server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
