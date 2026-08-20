import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase, PROJECT_FILES_BUCKET, type FileCategory, type ProjectFile } from '../lib/supabaseClient';
import './ProjectFiles.css';

interface ProjectFilesProps {
  projectId: string;
  category: FileCategory;
  userId: string;
  canUpload: boolean;
  title: string;
  emptyLabel: string;
  uploadLabel: string;
}

function formatSize(bytes: number | null) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Anexos de um projeto, por categoria ("brief" = referência do engenheiro,
 * "deliverable" = entrega do designer). Upload vai pro Storage
 * (bucket `project-files`, caminho `<projectId>/<category>/<uuid>-<nome>`)
 * + uma linha de metadados em `project_files`. Download usa signed URL
 * (bucket é privado). Assina tempo real: upload de um lado aparece pro
 * outro sem recarregar.
 */
export function ProjectFiles({
  projectId,
  category,
  userId,
  canUpload,
  title,
  emptyLabel,
  uploadLabel,
}: ProjectFilesProps) {
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('project_files')
      .select('*')
      .eq('project_id', projectId)
      .eq('category', category)
      .order('created_at', { ascending: false });
    setFiles((data as ProjectFile[]) ?? []);
  }, [projectId, category]);

  useEffect(() => {
    load();
    const channel = supabase
      .channel(`project-files-${projectId}-${category}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'project_files', filter: `project_id=eq.${projectId}` },
        load,
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [projectId, category, load]);

  async function handleUpload(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    for (const file of Array.from(fileList)) {
      const path = `${projectId}/${category}/${crypto.randomUUID()}-${file.name}`;
      const { error: uploadError } = await supabase.storage.from(PROJECT_FILES_BUCKET).upload(path, file);
      if (!uploadError) {
        await supabase.from('project_files').insert({
          project_id: projectId,
          storage_path: path,
          file_name: file.name,
          file_size: file.size,
          mime_type: file.type || null,
          category,
          uploaded_by: userId,
        });
      }
    }
    setUploading(false);
    if (inputRef.current) inputRef.current.value = '';
    load();
  }

  async function handleDownload(file: ProjectFile) {
    const { data } = await supabase.storage.from(PROJECT_FILES_BUCKET).createSignedUrl(file.storage_path, 60);
    if (data?.signedUrl) window.open(data.signedUrl, '_blank', 'noopener');
  }

  async function handleDelete(file: ProjectFile) {
    await supabase.storage.from(PROJECT_FILES_BUCKET).remove([file.storage_path]);
    await supabase.from('project_files').delete().eq('id', file.id);
    load();
  }

  return (
    <div className="project-files">
      <div className="project-files__header">
        <h3>{title}</h3>
        {canUpload && (
          <label className={`btn-secondary btn-secondary--small ${uploading ? 'is-disabled' : ''}`}>
            {uploading ? '…' : uploadLabel}
            <input
              ref={inputRef}
              type="file"
              multiple
              className="project-files__input"
              onChange={(e) => handleUpload(e.target.files)}
              disabled={uploading}
            />
          </label>
        )}
      </div>
      {files.length === 0 ? (
        <p className="project-files__empty">{emptyLabel}</p>
      ) : (
        <ul className="project-files__list">
          {files.map((file) => (
            <li key={file.id} className="project-files__item">
              <button type="button" className="project-files__name" onClick={() => handleDownload(file)}>
                {file.file_name}
              </button>
              <span className="project-files__size">{formatSize(file.file_size)}</span>
              {file.uploaded_by === userId && (
                <button
                  type="button"
                  className="project-files__delete"
                  onClick={() => handleDelete(file)}
                  aria-label="Remover"
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
