/**
 * @file LicenseBlockedPage.tsx
 * @description Shown when a login/request is rejected because the account or its institution
 * is inactive, or the institution's license has expired. Distinct from a generic login error so
 * the person understands this is an access-control state, not a wrong password.
 */

import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const REASON_COPY: Record<string, { title: string; description: string }> = {
    ACCOUNT_INACTIVE: {
        title: 'Hesabınız Pasif Durumda',
        description: 'Hesabınız yönetici tarafından pasif duruma alınmıştır. Erişiminizin tekrar açılması için kurumunuzla iletişime geçin.',
    },
    INSTITUTION_INACTIVE: {
        title: 'Kurum Erişimi Pasif Durumda',
        description: 'Bağlı olduğunuz kurumun sistem erişimi yönetici tarafından pasif duruma alınmıştır.',
    },
    LICENSE_EXPIRED: {
        title: 'Lisans Süresi Doldu',
        description: 'Kurumunuzun MediSaha lisans süresi sona ermiştir. Erişimin devam edebilmesi için lisansın yenilenmesi gerekiyor.',
    },
};

const DEFAULT_COPY = {
    title: 'Erişim Kısıtlandı',
    description: 'Hesabınızla şu anda sisteme erişilemiyor.',
};

const LicenseBlockedPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const reason = searchParams.get('reason') || '';
    const serverMessage = searchParams.get('message');
    const copy = REASON_COPY[reason] || DEFAULT_COPY;

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 font-sans">
            <div className="max-w-md w-full bg-white p-8 md:p-10 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 text-center">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center mb-6">
                    <svg className="w-7 h-7 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                    </svg>
                </div>

                <h1 className="text-xl font-extrabold text-slate-900 mb-2">{copy.title}</h1>
                <p className="text-sm text-slate-500 leading-relaxed mb-1">{copy.description}</p>
                {serverMessage && (
                    <p className="text-xs text-slate-400 mt-3 bg-slate-50 rounded-xl p-3 border border-slate-100">
                        {decodeURIComponent(serverMessage)}
                    </p>
                )}

                <button
                    onClick={() => navigate('/login')}
                    className="mt-8 w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold py-3 rounded-2xl transition-colors duration-200"
                >
                    Giriş Sayfasına Dön
                </button>
            </div>
        </div>
    );
};

export default LicenseBlockedPage;
