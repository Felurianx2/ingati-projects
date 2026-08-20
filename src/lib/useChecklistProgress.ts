import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabaseClient';
import { TOTAL_CHECKLIST_ITEMS } from './checklistData';

export function useChecklistProgress(projectId: string, userId: string) {
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('checklist_progress')
      .select('item_id, checked')
      .eq('project_id', projectId);
    const map: Record<string, boolean> = {};
    (data ?? []).forEach((row) => {
      map[row.item_id] = row.checked;
    });
    setCheckedMap(map);
    setLoading(false);
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = useCallback(
    async (itemId: string) => {
      const next = !checkedMap[itemId];
      setCheckedMap((prev) => ({ ...prev, [itemId]: next }));
      await supabase.from('checklist_progress').upsert({
        project_id: projectId,
        item_id: itemId,
        checked: next,
        checked_by: userId,
        checked_at: new Date().toISOString(),
      });
    },
    [checkedMap, projectId, userId],
  );

  const doneCount = Object.values(checkedMap).filter(Boolean).length;
  const progress = TOTAL_CHECKLIST_ITEMS === 0 ? 0 : doneCount / TOTAL_CHECKLIST_ITEMS;

  return { checkedMap, toggle, loading, progress, doneCount, total: TOTAL_CHECKLIST_ITEMS };
}
