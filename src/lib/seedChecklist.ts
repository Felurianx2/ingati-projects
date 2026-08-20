import { supabase } from './supabaseClient';
import { CHECKLIST_TEMPLATE } from './checklistData';

/**
 * Copia o template global (checklistData.ts) para a tabela
 * project_checklist_items de um projeto recém-criado. A partir daí os itens
 * são independentes do template — o engenheiro pode reescrever, remover ou
 * adicionar itens só neste projeto, sem afetar outros.
 */
export async function seedChecklistFromTemplate(projectId: string, userId: string) {
  const rows = CHECKLIST_TEMPLATE.flatMap((section) =>
    section.groups.flatMap((group, groupIndex) =>
      group.items.map((item, itemIndex) => ({
        project_id: projectId,
        section_id: section.id,
        group_key: group.labelKey ?? null,
        template_item_id: item.id,
        label_override: null,
        order_index: groupIndex * 1000 + itemIndex,
        created_by: userId,
      })),
    ),
  );
  const { error } = await supabase.from('project_checklist_items').insert(rows);
  if (error) throw error;
}
