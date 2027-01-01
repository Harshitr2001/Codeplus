import { Box } from '@chakra-ui/react';
import { lazy, Suspense } from 'react';
import { Toaster } from 'react-hot-toast';
import { Route, Routes } from 'react-router';
import { GuestOnly, RequireAuth } from './components/RouteGuards.jsx';
import { Header } from './components/Header.jsx';
import { Loader } from './components/Loader.jsx';
import { ChangePassword } from './pages/ChangePassword.jsx';
import { CoursePage } from './pages/CoursePage.jsx';
import { Courses } from './pages/Courses.jsx';
import { ForgetPassword } from './pages/ForgetPassword.jsx';
import { Home } from './pages/Home.jsx';
import { Login } from './pages/Login.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { PaymentFail } from './pages/PaymentFail.jsx';
import { PaymentSuccess } from './pages/PaymentSuccess.jsx';
import { Profile } from './pages/Profile.jsx';
import { Register } from './pages/Register.jsx';
import { RequestCourse } from './pages/RequestCourse.jsx';
import { ResetPassword } from './pages/ResetPassword.jsx';
import { Subscribe } from './pages/Subscribe.jsx';
import { UpdateProfile } from './pages/UpdateProfile.jsx';
import { VerifyEmail } from './pages/VerifyEmail.jsx';
import { STAFF_ROLES } from './utils/constants.js';

const AdminArea = lazy(() => import('./pages/admin/AdminArea.jsx'));

const toastOptions = {
  style: { background: '#2d3748', color: '#f7fafc', maxWidth: '420px' },
};

export const App = () => (
  <>
    <Header />
    <Box as="main">
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/request" element={<RequestCourse />} />
          <Route path="/verify/email/:token" element={<VerifyEmail />} />
          <Route path="/paymentfail" element={<PaymentFail />} />

          <Route element={<GuestOnly />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgetpassword" element={<ForgetPassword />} />
            <Route path="/resetpassword/:token" element={<ResetPassword />} />
          </Route>

          <Route element={<RequireAuth />}>
            <Route path="/course/:id" element={<CoursePage />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/updateprofile" element={<UpdateProfile />} />
            <Route path="/changepassword" element={<ChangePassword />} />
            <Route path="/subscribe" element={<Subscribe />} />
            <Route path="/paymentsuccess" element={<PaymentSuccess />} />
          </Route>

          <Route element={<RequireAuth roles={STAFF_ROLES} />}>
            <Route path="/admin/*" element={<AdminArea />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Box>
    <Toaster toastOptions={toastOptions} containerStyle={{ top: 76 }} />
  </>
);
