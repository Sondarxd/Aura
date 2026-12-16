import React, { useState } from 'react';
import { Building2 } from 'lucide-react';
import { Company } from '../types';
import { AuthShell, inputClass, primaryButtonClass } from './AuthShell';

interface Props {
  isSuperAdmin: boolean;
  onCreate: (data: Partial<Company>) => Promise<void> | void;
  onLogout: () => void;
  notice?: string;
}

// Pantalla para una instalación nueva, cuando aún no hay empresas.
export const FirstCompanySetup: React.FC<Props> = ({ isSuperAdmin, onCreate, onLogout, notice }) => {
  const [name, setName] = useState('');
  const [departments, setDepartments] = useState('Operaciones, Ventas, Administración');
  const [sedes, setSedes] = useState('Sede Principal');
  const [employees, setEmployees] = useState('50');
  const [saving, setSaving] = useState(false);

  const split = (v: string) => v.split(',').map(x => x.trim()).filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    await onCreate({
      name: name.trim(),
      industry: '',
      totalEmployees: Number(employees) || 0,
      departments: split(departments),
      sedes: split(sedes),
      hideSmallDeptsThreshold: true,
      minAnonymityThreshold: 5,
      daysRemaining: 365,
    });
    setSaving(false);
  };

  return (
    <AuthShell>
      <div className="bg-white text-[#0B1C30] rounded-3xl p-7 sm:p-9 shadow-2xl space-y-5">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF3EB] text-[#D9531E] flex items-center justify-center mx-auto">
            <Building2 className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-[#091426]">
            {isSuperAdmin ? 'Crea la primera empresa' : 'Tu empresa no está disponible'}
          </h2>
          <p className="text-xs text-[#45474C]">
            {isSuperAdmin
              ? 'Aún no hay empresas registradas. Después podrás agregar más y sus usuarios desde "Empresas".'
              : 'Pide al administrador de Aura HR que revise tu acceso.'}
          </p>
        </div>
        {notice && <p className="text-xs text-red-600 text-center">{notice}</p>}
        {isSuperAdmin && (
          <form onSubmit={handleSubmit} className="space-y-3">
            <label className="block text-xs font-bold">Nombre de la empresa
              <input required value={name} onChange={e => setName(e.target.value)} className={inputClass + ' mt-1'} />
            </label>
            <label className="block text-xs font-bold">Áreas (separadas por coma)
              <input value={departments} onChange={e => setDepartments(e.target.value)} className={inputClass + ' mt-1'} />
            </label>
            <label className="block text-xs font-bold">Sedes (separadas por coma)
              <input value={sedes} onChange={e => setSedes(e.target.value)} className={inputClass + ' mt-1'} />
            </label>
            <label className="block text-xs font-bold">Número de colaboradores
              <input type="number" min={0} value={employees} onChange={e => setEmployees(e.target.value)} className={inputClass + ' mt-1'} />
            </label>
            <button type="submit" disabled={saving} className={primaryButtonClass}>
              {saving ? 'Creando...' : 'Crear empresa'}
            </button>
          </form>
        )}
        <button onClick={onLogout} className="w-full text-xs text-[#75777D] hover:text-[#091426]">Salir</button>
      </div>
    </AuthShell>
  );
};
