import { createRouter, createRoute, createRootRoute, RouterProvider, Outlet } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AddStudent from './pages/AddStudent';
import StudentDetail from './pages/StudentDetail';
import AddCurricularActivity from './pages/AddCurricularActivity';
import EditCurricularActivity from './pages/EditCurricularActivity';
import AddExtraCurricularActivity from './pages/AddExtraCurricularActivity';
import EditExtraCurricularActivity from './pages/EditExtraCurricularActivity';
import StudentReport from './pages/StudentReport';
import ProfileSetup from './components/ProfileSetup';
import LoginPrompt from './components/LoginPrompt';

function RootComponent() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  
  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;
  const showLoginPrompt = !isAuthenticated;

  if (showLoginPrompt) {
    return <LoginPrompt />;
  }

  if (showProfileSetup) {
    return <ProfileSetup />;
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

const rootRoute = createRootRoute({
  component: RootComponent,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Dashboard,
});

const addStudentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students/add',
  component: AddStudent,
});

const studentDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students/$id',
  component: StudentDetail,
});

const addCurricularActivityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students/$id/activities/curricular/add',
  component: AddCurricularActivity,
});

const editCurricularActivityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students/$id/activities/curricular/$activityId/edit',
  component: EditCurricularActivity,
});

const addExtraCurricularActivityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students/$id/activities/extracurricular/add',
  component: AddExtraCurricularActivity,
});

const editExtraCurricularActivityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students/$id/activities/extracurricular/$activityId/edit',
  component: EditExtraCurricularActivity,
});

const studentReportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students/$id/report',
  component: StudentReport,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  addStudentRoute,
  studentDetailRoute,
  addCurricularActivityRoute,
  editCurricularActivityRoute,
  addExtraCurricularActivityRoute,
  editExtraCurricularActivityRoute,
  studentReportRoute,
]);

const router = createRouter({ routeTree });

export default function App() {
  return <RouterProvider router={router} />;
}
