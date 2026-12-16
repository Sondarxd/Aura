import React, { useState } from 'react';
import { KeyRound, AlertCircle } from 'lucide-react';
import { api, SessionUser } from '../api';
import { AuthShell, inputClass, primaryButtonClass } from './AuthShell';

interface Props {
  user: SessionUser;
  onChanged: (user: SessionUser) => void;
  onLogout: () => void;
}

// Se muestra al entrar con una clave temporal: hay que cambiarla antes de seguir.
export const ChangePasswordPage: React.FC<Props> = ({ user, onChanged, onLogout }) => {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (next.length < 10) return setError('La nueva contraseña debe tener al menos 10 caracteres.');
    if (next !== repeat) return setError('Las dos contraseñas nuevas no coinciden.');
    setSaving(true);
    try {
      const res = await api.changePassword(current, next);
      onChanged(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar la contraseña.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthShell>
      <div className="bg-white text-[#0B1C30] rounded-3xl p-7 sm:p-9 shadow-2xl space-y-5">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF3EB] text-[#D9531E] flex items-center justify-center mx-auto">
            <KeyRound className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-[#091426]">Crea tu contraseña</h2>
          <p className="text-xs text-[#45474C]">
            Hola {user.name}. Entraste con una clave temporal; elige una propia para continuar.
          </p>
        </div>
        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> <span>{error}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-xs font-bold">Clave temporal
            <input type="password" required value={current} onChange={e => setCurrent(e.target.value)} className={inputClass + ' mt-1'} autoComplete="current-password" />
          </label>
          <label className="block text-xs font-bold">Nueva contraseña (mínimo 10 caracteres)
            <input type="password" required minLength={10} value={next} onChange={e => setNext(e.target.value)} className={inputClass + ' mt-1'} autoComplete="new-password" />
          </label>
          <label className="block text-xs font-bold">Repite la nueva contraseña
            <input type="password" required minLength={10} value={repeat} onChange={e => setRepeat(e.target.value)} className={inputClass + ' mt-1'} autoComplete="new-password" />
          </label>
          <button type="submit" disabled={saving} className={primaryButtonClass}>
            {saving ? 'Guardando...' : 'Guardar y continuar'}
          </button>
        </form>
        <button onClick={onLogout} className="w-full text-xs text-[#75777D] hover:text-[#091426]">Salir</button>
      </div>
    </AuthShell>
  );
};
