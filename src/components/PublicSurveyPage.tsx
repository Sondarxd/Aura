import React, { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { api, PublicSurvey } from '../api';
import { Company } from '../types';
import { SurveyTakeModal } from './SurveyTakeModal';
import { AuthShell } from './AuthShell';

// Página que abre el enlace público de la encuesta (?encuesta=TOKEN). No pide sesión.
export const PublicSurveyPage: React.FC<{ token: string }> = ({ token }) => {
  const [data, setData] = useState<PublicSurvey | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    api.publicSurvey(token)
      .then(setData)
      .catch(err => setError(err instanceof Error ? err.message : 'No se pudo abrir la encuesta.'));
  }, [token]);

  if (error || !data) {
    return (
      <AuthShell>
        <div className="bg-white text-[#0B1C30] rounded-3xl p-7 shadow-2xl text-center space-y-3">
          {error ? (
            <>
              <AlertCircle className="w-8 h-8 text-[#D9531E] mx-auto" />
              <p className="text-sm font-semibold">{error}</p>
            </>
          ) : (
            <p className="text-sm">Cargando encuesta...</p>
          )}
        </div>
      </AuthShell>
    );
  }

  if (!open) {
    return (
      <AuthShell>
        <div className="bg-white text-[#0B1C30] rounded-3xl p-7 shadow-2xl text-center space-y-3">
          <p className="text-sm font-semibold">Gracias por tu tiempo. Ya puedes cerrar esta página.</p>
        </div>
      </AuthShell>
    );
  }

  // La encuesta solo usa estos campos de la empresa
  const company = {
    hideSmallDeptsThreshold: true,
    departmentStats: [],
    companyUsers: [],
    ...data.company,
  } as unknown as Company;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B1C30] via-[#091426] to-[#1E293B]">
      <SurveyTakeModal
        isOpen
        onClose={() => setOpen(false)}
        survey={data.survey}
        currentCompany={company}
        onCompleteAnonymousSurvey={async (submission) => {
          const { calculatedScore: _ignored, ...payload } = submission;
          return api.submit(token, payload);
        }}
      />
    </div>
  );
};
