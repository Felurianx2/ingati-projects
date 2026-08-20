import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase, type Profile } from '../lib/supabaseClient';
import { IngatiMark } from './IngatiMark';
import { LanguageSwitcher } from './LanguageSwitcher';
import './AppShell.css';

interface AppShellProps {
  profile: Profile;
  sidebarContent?: ReactNode;
  title: string;
  subtitle?: string;
  headerActions?: ReactNode;
  children: ReactNode;
}

export function AppShell({ profile, sidebarContent, title, subtitle, headerActions, children }: AppShellProps) {
  const { t } = useTranslation();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <IngatiMark size={26} className="sidebar__mark" />
          <span className="sidebar__brand-text">
            <span className="sidebar__brand-text-thin">Checklist</span>
            <br />
            Croquis et Plans
          </span>
        </div>

        {sidebarContent}

        <div className="sidebar__footer">
          <div className="sidebar__user">
            <span className="sidebar__user-name">{profile.full_name}</span>
            <span className="sidebar__user-role">
              {profile.role === 'engineer' ? t('roles.engineer') : t('roles.dibujante')}
            </span>
          </div>
          <LanguageSwitcher className="sidebar__lang" />
          <button className="sidebar__signout" onClick={() => supabase.auth.signOut()}>
            {t('nav.signOut')}
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="main__header">
          <div>
            <h1 className="main__title">{title}</h1>
            {subtitle && <p className="main__subtitle">{subtitle}</p>}
          </div>
          {headerActions}
        </div>
        {children}
      </main>
    </div>
  );
}
