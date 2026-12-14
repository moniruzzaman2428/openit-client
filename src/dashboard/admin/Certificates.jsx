import { useEffect, useMemo, useState } from 'react';
import {
  FaBan,
  FaCertificate,
  FaCheckCircle,
  FaEdit,
  FaEye,
  FaPlus,
  FaPrint,
  FaSearch,
  FaSpinner,
  FaTimes,
  FaTrash,
} from 'react-icons/fa';
import Swal from 'sweetalert2';
import {
  createCertificate,
  deleteCertificate,
  getCertificates,
  revokeCertificate,
  updateCertificate,
} from '../../services/certificateService';
import api from '../../services/api';
import CertificateTemplate from '../../components/CertificateTemplate';
import {
  DURATIONS,
  StudentPicker,
  normalizeDuration,
  withCompletion,
} from './certificateForm';
import {
  buildCertificateData,
  formatShortDate,
  idOf,
  pick,
  removeEmpty,
  toInputDate,
} from '../../utils/certificateUtils';

const GRADES = ['A+', 'A', 'A-', 'B+', 'B', 'C'];
const PERFORMANCES = ['Excellent', 'Very Good', 'Good', 'Satisfactory'];

const emptyForm = {
  student: '',
  course: '',
  startDate: '',
  completionDate: '',
  duration: '',
  grade: 'A+',
  performance: 'Excellent',
  status: 'valid',
};


/* ---------------------------------------------------------------
   Page
--------------------------------------------------------------- */
const inputCls =
  'w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-gray-100';
const labelCls = 'block text-sm font-semibold text-gray-700 mb-2';

const Certificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editing, setEditing] = useState(null);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchData = async () => {
    setLoading(true);

    try {
      const [certRes, studentRes] = await Promise.all([
        getCertificates(),
        api
          .get('/students', { params: { limit: 500, sort: 'name' } })
          .catch(() => ({ data: { data: { students: [] } } })),
      ]);

      setCertificates(certRes.data?.certificates || []);
      setStudents(studentRes.data?.data?.students || studentRes.data?.students || []);
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Failed',
        text: err.response?.data?.message || 'Could not load certificates.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Full student records (father / mother / enrollment date live here)
  const studentsById = useMemo(
    () => Object.fromEntries(students.map((s) => [s._id, s])),
    [students]
  );

  // Students who already have a certificate
  const takenIds = useMemo(
    () => new Set(certificates.map((c) => idOf(c.student))),
    [certificates]
  );

  const stats = useMemo(
    () => ({
      total: certificates.length,
      valid: certificates.filter((c) => c.status === 'valid').length,
      revoked: certificates.filter((c) => c.status === 'revoked').length,
    }),
    [certificates]
  );

  const filteredCertificates = useMemo(() => {
    const q = search.toLowerCase();

    return certificates.filter((c) => {
      const matchesSearch = [c.certificateId, c.student?.name, c.course?.title].some((v) =>
        String(v || '').toLowerCase().includes(q)
      );
      const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [certificates, search, filterStatus]);

  const previewData = useMemo(
    () =>
      selectedCertificate
        ? buildCertificateData(selectedCertificate, studentsById[idOf(selectedCertificate.student)])
        : null,
    [selectedCertificate, studentsById]
  );

  const selectedFormStudent = studentsById[form.student];

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (certificate) => {
    const student = studentsById[idOf(certificate.student)];
    const data = buildCertificateData(certificate, student);

    setEditing(certificate);
    setForm({
      student: idOf(certificate.student) || '',
      course: idOf(certificate.course) || '',
      startDate: toInputDate(data.startDate),
      completionDate: toInputDate(certificate.completionDate),
      duration: normalizeDuration(certificate.duration || certificate.course?.duration),
      grade: certificate.grade || 'A+',
      performance: certificate.performance || 'Excellent',
      status: certificate.status || 'valid',
    });
    setShowModal(true);
  };

  // Choosing a student fills course, duration, start and completion date
  const handleStudentChange = (studentId) => {
    const student = studentsById[studentId];

    setForm((current) =>
      withCompletion({
        ...current,
        student: studentId,
        course: idOf(student?.course) || '',
        duration: normalizeDuration(student?.course?.duration),
        completionDate: '',
        startDate: toInputDate(
          pick(student?.enrollmentDate, student?.admissionDate, student?.joiningDate, student?.createdAt)
        ),
      })
    );
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!editing && !form.student) {
      Swal.fire({ icon: 'warning', title: 'Student সিলেক্ট করুন' });
      return;
    }

    setSaving(true);

    try {
      if (editing) {
        await updateCertificate(
          editing._id,
          removeEmpty({
            startDate: form.startDate,
            completionDate: form.completionDate,
            duration: form.duration,
            grade: form.grade,
            performance: form.performance,
            status: form.status,
          })
        );

        Swal.fire({ icon: 'success', title: 'Certificate Updated', timer: 1400, showConfirmButton: false });
      } else {
        const res = await createCertificate(
          removeEmpty({
            student: form.student,
            course: form.course,
            startDate: form.startDate,
            completionDate: form.completionDate,
            duration: form.duration,
            grade: form.grade,
            performance: form.performance,
          })
        );

        const cert = res.data.certificate;

        Swal.fire({
          icon: 'success',
          title: 'Certificate Issued!',
          html: `
            <div style="text-align:left">
              <p><strong>Certificate ID:</strong> ${cert.certificateId}</p>
              <p><strong>Verification Code:</strong> ${cert.verificationCode}</p>
            </div>
          `,
          confirmButtonColor: '#0F4C81',
        });
      }

      setShowModal(false);
      setEditing(null);
      setForm(emptyForm);
      await fetchData();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Failed',
        text: err.response?.data?.message || 'Could not save certificate.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePreview = (certificate) => {
    setSelectedCertificate(certificate);
    setShowPreview(true);
  };

  const handlePrint = () => window.print();

  const handleRevoke = async (id, certId) => {
    const result = await Swal.fire({
      title: 'Revoke Certificate?',
      text: `Revoke ${certId}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      confirmButtonText: 'Revoke',
    });
    if (!result.isConfirmed) return;

    try {
      await revokeCertificate(id);
      Swal.fire({ icon: 'success', title: 'Revoked', timer: 1300, showConfirmButton: false });
      await fetchData();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Failed',
        text: err.response?.data?.message || 'Could not revoke certificate.',
      });
    }
  };

  const handleDelete = async (certificate) => {
    const result = await Swal.fire({
      title: 'Delete certificate?',
      text: `${certificate.certificateId} will be permanently deleted.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      confirmButtonText: 'Delete',
    });
    if (!result.isConfirmed) return;

    try {
      await deleteCertificate(certificate._id);
      setShowPreview(false);
      setSelectedCertificate(null);
      Swal.fire({ icon: 'success', title: 'Deleted', timer: 1300, showConfirmButton: false });
      await fetchData();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Failed',
        text: err.response?.data?.message || 'Could not delete certificate.',
      });
    }
  };

  const statCards = [
    { label: 'Total Certificates', value: stats.total, icon: FaCertificate, tone: 'bg-blue-50 text-blue-600' },
    { label: 'Valid Certificates', value: stats.valid, icon: FaCheckCircle, tone: 'bg-green-50 text-green-600' },
    { label: 'Revoked Certificates', value: stats.revoked, icon: FaBan, tone: 'bg-red-50 text-red-600' },
  ];

  return (
    <div className="space-y-6 admin-certificate-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-dark">Certificate Management</h1>
          <p className="text-gray-500 text-sm mt-1">Issue, preview, print and manage student certificates.</p>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-3 bg-primary text-white rounded-xl text-sm font-semibold shadow-lg hover:opacity-90"
        >
          <FaPlus />
          Issue Certificate
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
        {statCards.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="bg-white rounded-2xl border p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${tone}`}>
              <Icon className="text-xl" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{label}</p>
              <h3 className="text-2xl font-bold text-dark">{value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Search and Filter */}
      <div className="bg-white border rounded-2xl p-4 flex flex-col sm:flex-row gap-3 print:hidden">
        <div className="relative flex-1">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search certificate, student or course..."
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-3 rounded-xl border border-gray-200 outline-none"
        >
          <option value="all">All Status</option>
          <option value="valid">Valid</option>
          <option value="revoked">Revoked</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden print:hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <FaSpinner className="text-2xl text-primary animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-500">
                  <th className="px-5 py-4">Certificate ID</th>
                  <th className="px-5 py-4">Student</th>
                  <th className="px-5 py-4 hidden md:table-cell">Course</th>
                  <th className="px-5 py-4">Completion</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-50">
                {filteredCertificates.map((c) => (
                  <tr key={c._id} className="hover:bg-gray-50/70">
                    <td className="px-5 py-4 font-mono text-xs text-primary font-semibold">{c.certificateId}</td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-dark">{c.student?.name || '-'}</p>
                      <p className="text-xs text-gray-400">{c.student?.studentId || '-'}</p>
                    </td>

                    <td className="px-5 py-4 text-gray-500 hidden md:table-cell">{c.course?.title || '-'}</td>
                    <td className="px-5 py-4 text-gray-500">{formatShortDate(c.completionDate)}</td>

                    <td className="px-5 py-4">
                      <span
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg capitalize ${
                          c.status === 'valid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <button onClick={() => handlePreview(c)} className="p-2.5 rounded-lg text-blue-600 hover:bg-blue-50" title="Preview Certificate">
                        <FaEye />
                      </button>
                      <button onClick={() => openEdit(c)} className="p-2.5 rounded-lg text-amber-600 hover:bg-amber-50" title="Edit">
                        <FaEdit />
                      </button>
                      {c.status === 'valid' && (
                        <button onClick={() => handleRevoke(c._id, c.certificateId)} className="p-2.5 rounded-lg text-orange-600 hover:bg-orange-50" title="Revoke">
                          <FaBan />
                        </button>
                      )}
                      <button onClick={() => handleDelete(c)} className="p-2.5 rounded-lg text-red-600 hover:bg-red-50" title="Delete">
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredCertificates.length === 0 && (
              <div className="text-center py-14 text-gray-400">No certificates found.</div>
            )}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto print:hidden">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl my-auto">
            <div className="flex items-center justify-between p-5 border-b">
              <div>
                <h2 className="text-lg font-bold text-dark">{editing ? 'Update Certificate' : 'Issue Certificate'}</h2>
                <p className="text-xs text-gray-400 mt-1">Open IT Institute</p>
              </div>
              <button onClick={closeModal} className="p-2 rounded-lg text-gray-400 hover:bg-gray-100">
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className={labelCls}>Select Student *</label>
                <StudentPicker
                  students={students}
                  takenIds={takenIds}
                  value={form.student}
                  onChange={handleStudentChange}
                  disabled={Boolean(editing)}
                  className={inputCls}
                />
              </div>

              {selectedFormStudent && (
                <div className="p-4 bg-blue-50 rounded-xl text-sm space-y-0.5">
                  <p className="font-semibold text-blue-900">{selectedFormStudent.name}</p>
                  <p className="text-blue-700 text-xs">{selectedFormStudent.course?.title || 'Course information unavailable'}</p>
                  <p className="text-blue-600 text-xs">
                    Father: {pick(selectedFormStudent.fatherName, selectedFormStudent.father, 'N/A')}
                    {' · '}
                    Mother: {pick(selectedFormStudent.motherName, selectedFormStudent.mother, 'N/A')}
                  </p>
                </div>
              )}

              <div>
                <label className={labelCls}>Course Duration</label>
                <select
                  value={form.duration}
                  onChange={(e) => setForm(withCompletion({ ...form, duration: e.target.value }))}
                  className={inputCls}
                >
                  <option value="">Duration বাছুন</option>
                  {form.duration && !DURATIONS.includes(form.duration) && (
                    <option value={form.duration}>{form.duration}</option>
                  )}
                  {DURATIONS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm(withCompletion({ ...form, startDate: e.target.value }))}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Completion Date *</label>
                  <input
                    required
                    type="date"
                    value={form.completionDate}
                    onChange={(e) => setForm({ ...form, completionDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Performance</label>
                  <select
                    value={form.performance}
                    onChange={(e) => setForm({ ...form, performance: e.target.value })}
                    className={inputCls}
                  >
                    {PERFORMANCES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelCls}>Grade</label>
                  <select
                    value={form.grade}
                    onChange={(e) => setForm({ ...form, grade: e.target.value })}
                    className={inputCls}
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              {editing && (
                <div>
                  <label className={labelCls}>Certificate Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className={inputCls}
                  >
                    <option value="valid">Valid</option>
                    <option value="revoked">Revoked</option>
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3">
                <button type="button" onClick={closeModal} className="px-5 py-3 rounded-xl border text-sm font-semibold">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-3 rounded-xl bg-primary text-white text-sm font-semibold disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editing ? 'Update Certificate' : 'Issue Certificate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreview && selectedCertificate && (
        <div className="cert-modal fixed inset-0 z-[60] bg-black/70 overflow-y-auto">
          <div className="min-h-full flex items-center justify-center p-4 print:p-0">
            <div className="bg-white rounded-2xl w-full max-w-6xl p-4 sm:p-6 shadow-2xl print:p-0 print:shadow-none print:rounded-none">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5 print:hidden">
                <div>
                  <h2 className="text-lg font-bold text-dark">Certificate Preview</h2>
                  <p className="text-xs text-gray-500">{selectedCertificate.certificateId}</p>
                </div>

                <div className="flex gap-2">
                  {selectedCertificate.status === 'valid' && (
                    <button
                      onClick={handlePrint}
                      className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold"
                    >
                      <FaPrint />
                      Print / PDF
                    </button>
                  )}
                  <button onClick={() => setShowPreview(false)} className="p-3 rounded-xl bg-gray-100 text-gray-600">
                    <FaTimes />
                  </button>
                </div>
              </div>

              {selectedCertificate.status === 'valid' ? (
                <CertificateTemplate data={previewData} />
              ) : (
                <div className="p-10 text-center bg-red-50 rounded-xl print:hidden">
                  <FaBan className="text-4xl text-red-500 mx-auto mb-3" />
                  <h3 className="text-xl font-bold text-red-700">Certificate Revoked</h3>
                  <p className="text-sm text-red-500 mt-2">This certificate is no longer valid.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Certificates;