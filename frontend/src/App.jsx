import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PrivateRoute, PublicOnlyRoute } from './components/PrivateRoute';
import AppLayout from './components/layout/AppLayout';

import Login from './pages/auth/Login';
import Dashboard from './pages/shared/Dashboard';
import Profile from './pages/shared/Profile';

import CourseList from './pages/faculty/CourseList';
import CourseForm from './pages/faculty/CourseForm';
import StudentList from './pages/faculty/StudentList';
import StudentForm from './pages/faculty/StudentForm';
import FacultyList from './pages/faculty/FacultyList';
import FacultyForm from './pages/faculty/FacultyForm';

import MyCourses from './pages/student/MyCourses';
import MyAcademicProfile from './pages/student/MyAcademicProfile';

import Unauthorized from './pages/errors/Unauthorized';
import NotFound from './pages/errors/NotFound';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <Login />
              </PublicOnlyRoute>
            }
          />

          <Route element={<PrivateRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />

              <Route element={<PrivateRoute allowedRoles={['faculty']} />}>
                <Route path="/courses" element={<CourseList />} />
                <Route path="/courses/new" element={<CourseForm />} />
                <Route path="/courses/:id/edit" element={<CourseForm />} />
                <Route path="/students" element={<StudentList />} />
                <Route path="/students/new" element={<StudentForm />} />
                <Route path="/students/:id/edit" element={<StudentForm />} />
                <Route path="/faculty" element={<FacultyList />} />
                <Route path="/faculty/new" element={<FacultyForm />} />
              </Route>

              <Route element={<PrivateRoute allowedRoles={['student']} />}>
                <Route path="/student/courses" element={<MyCourses />} />
                <Route path="/student/record" element={<MyAcademicProfile />} />
              </Route>
            </Route>
          </Route>

          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
