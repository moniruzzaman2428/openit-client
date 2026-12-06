/* Shared helpers for certificate pages and the CertificateTemplate component */

export const isFilled = (v) => v !== undefined && v !== null && String(v).trim() !== '';
export const pick = (...values) => values.find(isFilled);
export const idOf = (v) => (v && typeof v === 'object' ? v._id : v);
export const removeEmpty = (obj = {}) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => isFilled(v)));

const toDate = (date) => {
  if (!date) return null;
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? null : d;
};

// "05 July 2025"
export const formatLongDate = (date) => {
  const d = toDate(date);
  if (!d) return 'N/A';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
};

// "04-02-2026"
export const formatShortDate = (date) => {
  const d = toDate(date);
  if (!d) return 'N/A';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}-${mm}-${d.getFullYear()}`;
};

// value for <input type="date">
export const toInputDate = (date) => {
  const d = toDate(date);
  return d ? d.toISOString().slice(0, 10) : '';
};

export const DEFAULT_DESCRIPTION =
  'MS. Word, MS. Excel, MS. PowerPoint, MS. Access & Internet Browsing.';

/**
 * Turns an API certificate (+ optional full student record) into the flat object
 * that <CertificateTemplate data={...} /> needs. Field-name differences between
 * backends (fatherName / father_name / guardianName ...) are handled here.
 */
export const buildCertificateData = (certificate, studentFallback = {}) => {
  if (!certificate) return null;

  const populated =
    certificate.student && typeof certificate.student === 'object'
      ? removeEmpty(certificate.student)
      : {};
  const student = { ...studentFallback, ...populated };

  const course =
    certificate.course && typeof certificate.course === 'object'
      ? certificate.course
      : student.course && typeof student.course === 'object'
        ? student.course
        : {};

  return {
    serial: pick(certificate.serialNumber, certificate.serialNo, certificate.certificateId, 'N/A'),
    certificateId: certificate.certificateId,
    verificationCode: certificate.verificationCode,
    studentName: pick(student.name, student.fullName, certificate.studentName, 'Student Name'),
    fatherName: pick(
      student.fatherName, student.father_name, student.father,
      certificate.fatherName, student.guardianName, 'N/A'
    ),
    motherName: pick(
      student.motherName, student.mother_name, student.mother,
      certificate.motherName, 'N/A'
    ),
    startDate: pick(
      certificate.startDate, certificate.courseStartDate,
      student.enrollmentDate, student.admissionDate, student.joiningDate,
      student.startDate, student.createdAt
    ),
    completionDate: certificate.completionDate,
    courseName: pick(certificate.courseName, course.title, course.name, 'Course Name'),
    performance: pick(certificate.performance, 'Excellent'),
    grade: pick(certificate.grade, 'A+'),
    description: pick(certificate.courseDescription, course.includes, DEFAULT_DESCRIPTION),
    issueDate: pick(certificate.issueDate, certificate.createdAt),
  };
};