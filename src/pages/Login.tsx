import { useState } from 'react';
import { supabase, type Role } from '../lib/supabaseClient';
import { IngatiMark } from '../components/IngatiMark';
import './Login.css';

export function Login() {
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
      setError(err instanceof Error ? err.message : 'Algo deu errado. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-card__brand">
          <IngatiMark size={28} />
          <span className="auth-card__brand-name">
            <span className="auth-card__brand-name-thin">Checklist</span> · Croquis et Plans
          </span>
        </div>
        <h1>{mode === 'signin' ? 'Entrar' : 'Criar conta'}</h1>
        <p className="auth-card__subtitle">
          Guia de mise en plan AutoCAD — acompanhamento de checklist por projeto.
        </p>

        <div className="auth-tabs" role="tablist" aria-label="Escolher entre entrar ou criar conta">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            className={mode === 'signin' ? 'active' : ''}
            onClick={() => setMode('signin')}
          >
            Já tenho conta
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={mode === 'signup' ? 'active' : ''}
            onClick={() => setMode('signup')}
          >
            Quero me cadastrar
          </button>
        </div>

        {error && <p className="auth-error">{error}</p>}

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div className="field">
              <label htmlFor="fullName">Nome completo</label>
              <input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Senha</label>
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
              <label htmlFor="role">Perfil</label>
              <select id="role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
                <option value="dibujante">Dibujante</option>
                <option value="engineer">Engenheiro</option>
              </select>
            </div>
          )}

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Aguarde…' : mode === 'signin' ? 'Entrar' : 'Criar conta'}
          </button>
        </form>
      </div>
    </div>
  );
}
