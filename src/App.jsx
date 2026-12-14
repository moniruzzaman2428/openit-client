import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import {
  AdminRoute,
  TeacherRoute,
  StudentRoute,
  PublicOnlyRoute,
  LoginRequiredRoute, // ✅ NEW
} from './routes/ProtectedRoute';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import TeacherLayout from './layouts/TeacherLayout';
import StudentLayout from './layouts/StudentLayout';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

import Unauthorized from './pages/Unauthorized';
import Loading from './components/Loading/Loading';
import BlogAdminLayout from './layouts/BlogAdminLayout';
import BlogPage from './pages/BlogPage';
import BlogDetails from './pages/BlogDetails';
import BlogLayout from './layouts/BlogLayout';
import BlogDashboard from './pages/BlogDashboard';
// import Exam from './components/Exam/Exam';
// import ExamResult from './Exam/ExamResult';
// ========== LAZY LOADED PAGES ==========
// Public
const Home = lazy(() => import('./pages/public/Home'));
const About = lazy(() => import('./pages/public/About'));
const Courses = lazy(() => import('./pages/public/Courses'));
const CourseDetails = lazy(() => import('./pages/public/CourseDetails'));
const NoticesDetails = lazy(() => import('./pages/public/NoticesDetails'));
const Admission = lazy(() => import('./pages/public/Admission'));
const Notices = lazy(() => import('./pages/public/Notices'));
const Gallery = lazy(() => import('./pages/public/Gallery'));
const Results = lazy(() => import('./pages/public/Results'));
const Contact = lazy(() => import('./pages/public/Contact'));
const TypingTest = lazy(() => import('./pages/public/TypingTest'));
// const ExamResult = lazy(() => import('./Exam/ExamResult'));
const Exam = lazy(() => import('./components/Exam/Exam'));
// const OnlineExam = lazy(() => import('./pages/public/TypingTest'));
const MouseAccuracyGame = lazy(() => import('./pages/public/MouseAccuracyGame'));
const VerifyCertificate = lazy(() => import('./pages/public/VerifyCertificate'));

// ✅ NEW: Student Info (PublicLayout এ দেখাবে, কিন্তু লগইন লাগবে)
const StudentInfo = lazy(() => import('./pages/public/StudentInfo'));
const StudentProfileDetails = lazy(() => import('./pages/public/StudentProfileDetails'));

// Admin
const AdminDashboard = lazy(() => import('./dashboard/admin/Dashboard'));
const AdminStudents = lazy(() => import('./dashboard/admin/Students'));
const AdminTeachers = lazy(() => import('./dashboard/admin/Teachers'));
const AdminCourses = lazy(() => import('./dashboard/admin/Courses'));
const AdminBatches = lazy(() => import('./dashboard/admin/Batches'));
const AdminAdmissions = lazy(() => import('./dashboard/admin/Admissions'));
const AdminPayments = lazy(() => import('./dashboard/admin/Payments'));
const AdminCertificates = lazy(() => import('./dashboard/admin/Certificates'));
const AdminNotices = lazy(() => import('./dashboard/admin/Notices'));
const AdminGallery = lazy(() => import('./dashboard/admin/Gallery'));
const AdminTestimonials = lazy(() => import('./dashboard/admin/Testimonials'));
const AdminBlogs = lazy(() => import('./pages/AdminBlogs'));
const BlogEditor = lazy(() => import('./pages/BlogEditor'));
const AdminAttendance = lazy(() => import('./dashboard/admin/Attendance'));
const AdminExams = lazy(() => import('./dashboard/admin/Exams'));
const AdminResults = lazy(() => import('./dashboard/admin/Results'));
const AdminStudentIdCards = lazy(() => import('./dashboard/admin/StudentIdCards'));
const AdminSettings = lazy(() => import('./dashboard/admin/Settings'));
const AdminProfile = lazy(() => import('./dashboard/admin/Profile'));

// Teacher
const TeacherDashboard = lazy(() => import('./dashboard/teacher/Dashboard'));
const TeacherCourses = lazy(() => import('./dashboard/teacher/Courses'));
const TeacherBatches = lazy(() => import('./dashboard/teacher/Batches'));
const TeacherStudents = lazy(() => import('./dashboard/teacher/Students'));
const TeacherAttendance = lazy(() => import('./dashboard/teacher/Attendance'));
const TeacherRoutine = lazy(() => import('./dashboard/teacher/Routine'));
const TeacherExams = lazy(() => import('./dashboard/teacher/Exams'));
const TeacherResults = lazy(() => import('./dashboard/teacher/Results'));
const TeacherNotices = lazy(() => import('./dashboard/teacher/Notices'));
const TeacherProfile = lazy(() => import('./dashboard/teacher/Profile'));
const TeacherChangePassword = lazy(() => import('./dashboard/teacher/ChangePassword'));

// Student
const StudentDashboard = lazy(() => import('./dashboard/student/Dashboard'));
const StudentProfile = lazy(() => import('./dashboard/student/Profile'));
const StudentCourse = lazy(() => import('./dashboard/student/Course'));
const StudentBatch = lazy(() => import('./dashboard/student/Batch'));
const StudentRoutine = lazy(() => import('./dashboard/student/Routine'));
const StudentAttendance = lazy(() => import('./dashboard/student/Attendance'));
const StudentExams = lazy(() => import('./dashboard/student/Exams'));
const StudentResults = lazy(() => import('./dashboard/student/Results'));
const StudentPayments = lazy(() => import('./dashboard/student/Payments'));
const StudentNotices = lazy(() => import('./dashboard/student/Notices'));
const StudentIdCard = lazy(() => import('./dashboard/student/StudentIdCard'));
const StudentCertificate = lazy(() => import('./dashboard/student/Certificate'));
const StudentChangePassword = lazy(() => import('./dashboard/student/ChangePassword'));

const PageLoader = () => <Loading />;

function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ============================================================
              PUBLIC LAYOUT (with header/footer)
          ============================================================ */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:slug" element={<CourseDetails />} />
            <Route path="/notices/:slug" element={<NoticesDetails />} />
            <Route path="/admission" element={<Admission />} />
            <Route path="/notices" element={<Notices />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/results" element={<Results />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/OnlineExam" element={<Exam/>} />
            <Route path="/TypingTest" element={<TypingTest />} />
            <Route path="/MouseAccuracyGame" element={<MouseAccuracyGame />} />
            <Route path="/verify-certificate" element={<VerifyCertificate />} />

            {/* ✅ NEW: Student Info — PublicLayout এ দেখাবে,
                কিন্তু লগইন ছাড়া কেউ access করতে পারবে না */}
            <Route
              path="/student-info"
              element={
                <LoginRequiredRoute>
                  <StudentInfo />
                </LoginRequiredRoute>
              }
            />
            <Route
              path="/student-info/:id"
              element={<StudentProfileDetails />}
            />
          </Route>

          {/* Auth */}
          <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
          <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
          <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>} /> 
          <Route path="/unauthorized" element={<Unauthorized />} />

          <Route element={<BlogLayout />}>
            <Route path="/blogs" element={<BlogPage />} />
            <Route path="/blogs/:slug" element={<BlogDetails />} />
          </Route>

          {/* Admin */}
          <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="students" element={<AdminStudents />} />
            <Route path="teachers" element={<AdminTeachers />} />
            <Route path="courses" element={<AdminCourses />} />
            <Route path="batches" element={<AdminBatches />} />
            <Route path="admissions" element={<AdminAdmissions />} />
            <Route path="attendance" element={<AdminAttendance />} />
            <Route path="exams" element={<AdminExams />} />
            <Route path="results" element={<AdminResults />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="receipts" element={<AdminPayments />} />
            <Route path="certificates" element={<AdminCertificates />} />
            <Route path="notices" element={<AdminNotices />} />
            <Route path="id-cards" element={<AdminStudentIdCards />} />
            <Route path="gallery" element={<AdminGallery />} />
            <Route path="testimonials" element={<AdminTestimonials />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="profile" element={<AdminProfile />} />
          </Route>


          {/* Blog Admin — protected routes */}
          <Route
            path="/admin/blogs"
            element={
              <AdminRoute>
                <BlogAdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<BlogDashboard />} />
            <Route path="articles" element={<AdminBlogs />} />
            <Route path="create" element={<BlogEditor />} />
            <Route path="edit/:id" element={<BlogEditor />} />
          </Route>
        
          {/* Teacher */}
          <Route path="/teacher" element={<TeacherRoute><TeacherLayout /></TeacherRoute>}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<TeacherDashboard />} />
            <Route path="courses" element={<TeacherCourses />} />
            <Route path="batches" element={<TeacherBatches />} />
            <Route path="students" element={<TeacherStudents />} />
            <Route path="routine" element={<TeacherRoutine />} />
            <Route path="attendance" element={<TeacherAttendance />} />
            <Route path="exams" element={<TeacherExams />} />
            <Route path="results" element={<TeacherResults />} />
            <Route path="notices" element={<TeacherNotices />} />
            <Route path="profile" element={<TeacherProfile />} />
            <Route path="change-password" element={<TeacherChangePassword />} />
          </Route>

          {/* Student */}
          <Route path="/student" element={<StudentRoute><StudentLayout /></StudentRoute>}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="profile" element={<StudentProfile />} />
            <Route path="course" element={<StudentCourse />} />
            <Route path="batch" element={<StudentBatch />} />
            <Route path="routine" element={<StudentRoutine />} />
            <Route path="attendance" element={<StudentAttendance />} />
            <Route path="exams" element={<StudentExams />} />
            <Route path="results" element={<StudentResults />} />
            <Route path="payments" element={<StudentPayments />} />
            <Route path="notices" element={<StudentNotices />} />
            <Route path="id-card" element={<StudentIdCard />} />
            <Route path="certificate" element={<StudentCertificate />} />
            <Route path="change-password" element={<StudentChangePassword />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}

export default App;