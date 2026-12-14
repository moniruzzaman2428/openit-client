import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCertificate, FaSearch, FaCheckCircle, FaTimesCircle, FaSpinner } from 'react-icons/fa';
import { verifyCertificate } from '../../services/certificateService';
import SEO from '../../components/seo/SEO';

const CENTER_CODE = '58155';

const formatDate = (value) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
};

const Info = ({ label, value, wide, mono }) => (
  <div className={`rounded-xl bg-gray-50 px-4 py-3 ${wide ? 'sm:col-span-2' : ''}`}>
    <dt className="text-xs text-gray-400">{label}</dt>
    <dd className={`mt-0.5 text-sm font-semibold text-dark break-words ${mono ? 'font-mono' : ''}`}>
      {value || 'N/A'}
    </dd>
  </div>
);

const ValidResult = ({ data }) => (
  <div className="overflow-hidden rounded-2xl border border-success/30 bg-white">
    <div className="flex items-center gap-3 bg-success/10 px-5 py-4">
      <FaCheckCircle className="text-3xl text-success shrink-0" />
      <div>
        <p className="font-bold text-success">VALID CERTIFICATE</p>
        <p className="text-xs text-gray-500">This certificate is verified and authentic.</p>
      </div>
    </div>

    <div className="border-b border-dashed px-5 py-5 text-center">
      <p className="text-xs text-gray-400">This certificate was awarded to</p>
      <h3 className="mt-1 text-2xl font-bold text-primary break-words">{data.studentName}</h3>
      <p className="mt-2 text-sm font-medium text-gray-600">{data.course}</p>
    </div>

    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-4">
      <Info label="Student ID" value={data.studentId} mono />
      <Info label="Certificate ID" value={data.certificateId} mono />
      <Info label="Course Duration" value={data.duration} />
      <Info label="Completion Date" value={formatDate(data.completionDate)} />
      <Info label="Issue Date" value={formatDate(data.issueDate)} wide />
    </dl>

    <div className="bg-primary px-5 py-4 text-center text-white">
      <p className="font-bold tracking-wide">{data.institute || 'OPEN IT INSTITUTE'}</p>
      <p className="mt-1 text-sm text-white/80">
        কেন্দ্র কোড: <span className="font-mono font-bold text-white">{CENTER_CODE}</span>
      </p>
    </div>
  </div>
);

const VerifyCertificate = () => {
  const [searchParams] = useSearchParams();
  const [certId, setCertId] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // URL থেকে id নিয়ে অটো ফিল + অটো ভেরিফাই
  useEffect(() => {
    const idFromUrl = searchParams.get('id') || searchParams.get('certificateId');

    if (idFromUrl) {
      setCertId(idFromUrl.toUpperCase());
      handleVerifyWithId(idFromUrl);
    }
  }, [searchParams]);

  const handleVerifyWithId = async (id) => {
    if (!id?.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await verifyCertificate(id.trim());
      setResult(res);
    } catch (err) {
      setResult({
        valid: false,
        message: err.response?.data?.message || 'Verification failed. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    await handleVerifyWithId(certId);
  };

  return (
    <div>
      <SEO
        title="Verify Certificate"
        description="Verify the authenticity of OPEN IT INSTITUTE certificates. Enter Certificate ID or Verification Code."
        path="/verify-certificate"
      />

      <section className="bg-gradient-to-r from-primary to-[#0a3a63] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-3">Verify Certificate</h1>
          <p className="text-white/80">
            Check the authenticity of any Open IT Institute certificate
          </p>
          <p className="mt-3 inline-block rounded-full bg-white/10 px-4 py-1.5 text-sm">
            কেন্দ্র কোড: <span className="font-mono font-bold">{CENTER_CODE}</span>
          </p>
        </div>
      </section>

      <section className="py-16 bg-light">
        <div className="max-w-lg mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-5 sm:p-8 border border-gray-100"
          >
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 text-primary mb-3">
                <FaCertificate className="text-2xl" />
              </div>
              <h2 className="text-xl font-bold text-dark">Certificate Verification</h2>
              <p className="text-sm text-gray-500 mt-1">
                Enter Certificate ID or Verification Code
              </p>
            </div>

            <form onSubmit={handleVerify} className="space-y-4">
              <input
                type="text"
                value={certId}
                onChange={(e) => setCertId(e.target.value.toUpperCase())}
                placeholder="e.g. CERT26123456"
                className="w-full px-4 py-3.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-center font-mono tracking-wider uppercase"
              />

              <button
                type="submit"
                disabled={loading || !certId.trim()}
                className="w-full py-3.5 bg-primary hover:bg-primary/90 text-white font-semibold rounded-xl transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <FaSpinner className="animate-spin" />
                ) : (
                  <>
                    <FaSearch /> Verify
                  </>
                )}
              </button>
            </form>

            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6"
              >
                {result.valid ? (
                  <ValidResult data={result.data} />
                ) : (
                  <div className="p-5 rounded-xl border bg-danger/5 border-danger/20 space-y-1">
                    <div className="flex items-center gap-2 text-danger font-bold">
                      <FaTimesCircle /> INVALID CERTIFICATE
                    </div>
                    <p className="text-sm text-gray-500">{result.message}</p>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default VerifyCertificate;