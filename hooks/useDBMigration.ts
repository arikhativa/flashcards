import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '@/drizzle/migrations';
import { db } from '@/lib/db';
import { useEffect, useState } from 'react';

let migrationPromise: Promise<boolean> | null = null;

function runMigrations() {
  if (!migrationPromise) {
    migrationPromise = migrate(db, migrations)
      .then(() => {
        console.info('Migration: Done');
        return true;
      })
      .catch((e) => {
        console.error('Migration:', e);
        return false;
      });
  }

  return migrationPromise;
}

export default function useDBMigrations(): boolean | null {
  const [success, setSuccess] = useState<boolean | null>(null);

  useEffect(() => {
    runMigrations().then(setSuccess);
  }, []);

  return success;
}
