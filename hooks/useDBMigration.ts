import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { eq } from 'drizzle-orm';
import { useEffect, useState } from 'react';
import { useColorScheme } from 'nativewind';
import { configTable } from '@/db/schema';
import migrations from '@/drizzle/migrations';
import { db, expoDBFile } from '@/lib/db';

async function initializeDatabase() {
  await migrate(db, migrations);
  // SQLite enforces foreign keys per connection, outside migration transactions.
  expoDBFile.execSync('PRAGMA foreign_keys = ON');
  const config = db.select().from(configTable).where(eq(configTable.id, 1)).get();
  return config ?? db.insert(configTable).values({}).returning().get();
}

let initialization: ReturnType<typeof initializeDatabase> | undefined;

export default function useDBMigrations() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const { setColorScheme } = useColorScheme();

  useEffect(() => {
    if (status !== 'loading') return;
    let active = true;
    initialization ??= initializeDatabase();
    initialization
      .then((config) => {
        if (!active) return;
        setColorScheme(config.theme);
        setStatus('ready');
      })
      .catch((error) => {
        if (!active) return;
        initialization = undefined;
        console.error('Database initialization failed', error);
        setStatus('error');
      });
    return () => {
      active = false;
    };
  }, [status, setColorScheme]);

  return { status, retry: () => setStatus('loading') };
}
