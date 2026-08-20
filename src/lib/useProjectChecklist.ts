import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase, type ProjectChecklistItem, type ChecklistItemProgress } from './supabaseClient';

/**
 * Checklist de um projeto específico (não o template global). Itens vêm de
 * project_checklist_items (semeados do template na criação do projeto, mas
 * editáveis daqui pra frente) + progresso de checklist_item_progress.
 * Assina tempo real nas duas tabelas — mudanças feitas pelo engenheiro
 * (editar/remover/adicionar item) ou pelo designer (marcar item) aparecem
 * ao vivo pro outro lado, sem precisar recarregar a página.
 */
export function useProjectChecklist(projectId: string, userId: string) {
  const { t } = useTranslation();
  const [items, setItems] = useState<ProjectChecklistItem[]>([]);
  const [progress, setProgress] = useState<Record<string, ChecklistItemProgress>>({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [{ data: itemRows }, { data: progressRows }] = await Promise.all([
      supabase
        .from('project_checklist_items')
        .select('*')
        .eq('project_id', projectId)
        .order('order_index', { ascending: true }),
      supabase.from('checklist_item_progress').select('*').eq('project_id', projectId),
    ]);
    setItems((itemRows as ProjectChecklistItem[]) ?? []);
    const map: Record<string, ChecklistItemProgress> = {};
    ((progressRows as ChecklistItemProgress[]) ?? []).forEach((row) => {
      map[row.project_checklist_item_id] = row;
    });
    setProgress(map);
    setLoading(false);
  }, [projectId]);

  useEffect(() => {
    load();
    const channel = supabase
      .channel(`project-checklist-${projectId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'project_checklist_items', filter: `project_id=eq.${projectId}` },
        load,
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'checklist_item_progress', filter: `project_id=eq.${projectId}` },
        load,
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [projectId, load]);

  const toggle = useCallback(
    async (itemId: string) => {
      const next = !(progress[itemId]?.checked ?? false);
      setProgress((prev) => ({
        ...prev,
        [itemId]: { project_checklist_item_id: itemId, checked: next, checked_by: userId, checked_at: new Date().toISOString() },
      }));
      await supabase.from('checklist_item_progress').upsert({
        project_checklist_item_id: itemId,
        project_id: projectId,
        checked: next,
        checked_by: userId,
        checked_at: new Date().toISOString(),
      });
    },
    [progress, projectId, userId],
  );

  const addItem = useCallback(
    async (sectionId: string, groupKey: 'plan' | 'profil' | null, label: string) => {
      const maxOrder = items
        .filter((i) => i.section_id === sectionId && (i.group_key ?? null) === groupKey)
        .reduce((max, i) => Math.max(max, i.order_index), 0);
      const { error } = await supabase.from('project_checklist_items').insert({
        project_id: projectId,
        section_id: sectionId,
        group_key: groupKey,
        template_item_id: null,
        label_override: label,
        order_index: maxOrder + 1,
        created_by: userId,
      });
      if (error) throw error;
      await load();
    },
    [items, projectId, userId, load],
  );

  const editLabel = useCallback(
    async (itemId: string, label: string) => {
      await supabase.from('project_checklist_items').update({ label_override: label }).eq('id', itemId);
      await load();
    },
    [load],
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      await supabase.from('project_checklist_items').delete().eq('id', itemId);
      await load();
    },
    [load],
  );

  const labelFor = useCallback(
    (item: ProjectChecklistItem) => {
      if (item.label_override) return item.label_override;
      if (item.template_item_id) return t(`items.${item.template_item_id}`);
      return '';
    },
    [t],
  );

  const doneCount = items.filter((i) => progress[i.id]?.checked).length;
  const total = items.length;
  const ratio = total === 0 ? 0 : doneCount / total;

  return {
    items,
    progress,
    loading,
    toggle,
    addItem,
    editLabel,
    removeItem,
    labelFor,
    doneCount,
    total,
    ratio,
    reload: load,
  };
}
