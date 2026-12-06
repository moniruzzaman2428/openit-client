import { useEffect, useMemo, useState } from 'react';
import { FaCertificate, FaCheckCircle, FaPrint, FaSpinner } from 'react-icons/fa';
import { getCertificates } from '../../services/certificateService';
import api from '../../services/api';
// import CertificateTemplate from '../../components/CertificateTemplate';
import { buildCertificateData } from '../../utils/certificateUtils';
import CertificateTemplate from '../../components/CertificateTemplate';

// If the certificate API does not populate father / mother / enrollment date,
// the student's own profile is loaded as a fallback. Adjust endpoints to your API.
const PROFILE_ENDPOINTS = ['/students/me', '/students/profile', '/auth/me'];

const loadOwnProfile = async () => {
  for (const url of PROFILE_ENDPOINTS) {
    try {
      const res = await api.get(url);
      const d = res.data;
      const profile = d?.data?.student || d?.student || d?.data?.user || d?.user || d?.data;
      if (profile && typeof profile === 'object') return profile;
    } catch {
      /* try the next endpoint */
    }
  }
  return {};
};


/* ---------------------------------------------------------------
   Page
--------------------------------------------------------------- */
const Certificate = () => {
  const [certificates, setCertificates] = useState([]);
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [certRes, ownProfile] = await Promise.all([getCertificates(), loadOwnProfile()]);
        if (cancelled) return;
        setCertificates(certRes.data?.certificates || []);
        setProfile(ownProfile);
      } catch (error) {
        console.error('Certificate loading failed:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const validCertificates = useMemo(
    () => certificates.filter((c) => c.status === 'valid'),
    [certificates]
  );

  const activeCertificate =
    validCertificates.find((c) => c._id === activeId) || validCertificates[0];

  const data = useMemo(
    () => buildCertificateData(activeCertificate, profile),
    [activeCertificate, profile]
  );

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <FaSpinner className="text-3xl text-primary animate-spin" />
      </div>
    );
  }

  if (!activeCertificate) {
    return (
      <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-sm border p-10 text-center">
        <div className="w-20 h-20 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5">
          <FaCertificate className="text-4xl" />
        </div>

        <h2 className="text-xl font-bold text-dark mb-2">Certificate Not Available Yet</h2>

        <p className="text-sm text-gray-500 leading-relaxed">
          Your certificate will be available here after successful course completion and approval by the
          institute admin.
        </p>

        <div className="mt-5 inline-flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-2 rounded-lg text-sm font-semibold">
          <FaSpinner />
          Awaiting Approval
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 certificate-wrapper">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-dark">My Certificate</h1>
          <p className="text-sm text-gray-500 mt-1">Your official course completion certificate</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {validCertificates.length > 1 && (
            <select
              value={activeCertificate._id}
              onChange={(e) => setActiveId(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
            >
              {validCertificates.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.course?.title || c.certificateId}
                </option>
              ))}
            </select>
          )}

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:opacity-90 transition"
          >
            <FaPrint />
            Print / Save PDF
          </button>
        </div>
      </div>

      <CertificateTemplate data={data} />

      <div className="flex items-center justify-center gap-2 text-sm text-green-600 font-semibold print:hidden">
        <FaCheckCircle />
        Official Valid Certificate
      </div>

    </div>
  );
};

export default Certificate;