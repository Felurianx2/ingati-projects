import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase, type Role } from '../lib/supabaseClient';
import { IngatiMark } from '../components/IngatiMark';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import './Login.css';

export function Login() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<Role>('dibujante');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'signin') {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
      } else {
        const { data, error: err } = await supabase.auth.signUp({ email, password });
        if (err) throw err;
        if (data.user) {
          const { error: profileErr } = await supabase
            .from('profiles')
            .insert({ id: data.user.id, full_name: fullName, role });
          if (profileErr) throw profileErr;
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('login.errors.generic'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-card__top">
          <div className="auth-card__brand">
            <IngatiMark size={28} />
            <span className="auth-card__brand-name">
              <span className="auth-card__brand-name-thin">Checklist</span> · Croquis et Plans
            </span>
          </div>
          <LanguageSwitcher />
        </div>
        <h1>{mode === 'signin' ? t('login.heading.signIn') : t('login.heading.signUp')}</h1>
        <p className="auth-card__subtitle">{t('login.subtitle')}</p>

        <div className="auth-tabs" role="tablist" aria-label="Escolher entre entrar ou criar conta">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            className={mode === 'signin' ? 'active' : ''}
            onClick={() => setMode('signin')}
          >
            {t('login.tabs.signIn')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={mode === 'signup' ? 'active' : ''}
            onClick={() => setMode('signup')}
          >
            {t('login.tabs.signUp')}
          </button>
        </div>

        {error && <p className="auth-error">{error}</p>}

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div className="field">
              <label htmlFor="fullName">{t('login.fields.fullName')}</label>
              <input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="email">{t('login.fields.email')}</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">{t('login.fields.password')}</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          {mode === 'signup' && (
            <div className="field">
              <label htmlFor="role">{t('login.fields.role')}</label>
              <select id="role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
                <option value="dibujante">{t('roles.dibujante')}</option>
                <option value="engineer">{t('roles.engineer')}</option>
              </select>
            </div>
          )}

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading
              ? t('common.pleaseWait')
              : mode === 'signin'
                ? t('login.submit.signIn')
                : t('login.submit.signUp')}
          </button>
        </form>
      </div>
    </div>
  );
}
