import { useCallback, useEffect, useState } from 'react';
import { adminService, type AdminSnapshot } from '@/services/adminService';

export function useAdminSnapshot() {
  const [data, setData] = useState<AdminSnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await adminService.getSnapshot();
      setData(snap);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, reload };
}
