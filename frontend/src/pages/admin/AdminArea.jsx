import { Box, Container, Flex, Grid } from '@chakra-ui/react';
import {
  RiAddCircleFill,
  RiDashboardFill,
  RiEyeFill,
  RiUser3Fill,
  RiUserAddFill,
} from 'react-icons/ri';
import { useSelector } from 'react-redux';
import { Navigate, NavLink, Route, Routes } from 'react-router';
import { selectUser } from '../../store/sessionSlice.js';
import { NotFound } from '../NotFound.jsx';
import { AddFaculty } from './AddFaculty.jsx';
import { AdminCourses } from './AdminCourses.jsx';
import { CreateCourse } from './CreateCourse.jsx';
import { Dashboard } from './Dashboard.jsx';
import { Faculties } from './Faculties.jsx';

const staffPages = [
  {
    path: 'dashboard',
    label: 'Dashboard',
    icon: RiDashboardFill,
    element: <Dashboard />,
  },
  {
    path: 'courses',
    label: 'Courses',
    icon: RiEyeFill,
    element: <AdminCourses />,
  },
  {
    path: 'createcourse',
    label: 'Create course',
    icon: RiAddCircleFill,
    element: <CreateCourse />,
  },
];

const adminPages = [
  {
    path: 'users',
    label: 'Faculty requests',
    icon: RiUser3Fill,
    element: <Faculties />,
  },
  {
    path: 'add-faculty',
    label: 'Add faculty',
    icon: RiUserAddFill,
    element: <AddFaculty />,
  },
];

const Sidebar = ({ pages }) => (
  <Flex
    as="nav"
    aria-label="Admin"
    direction={{ base: 'row', lg: 'column' }}
    wrap={{ base: 'wrap', lg: 'nowrap' }}
    gap="1"
    alignSelf="start"
    position={{ lg: 'sticky' }}
    top={{ lg: '24' }}
  >
    {pages.map(({ path, label, icon: Icon }) => (
      <NavLink key={path} to={`/admin/${path}`}>
        {({ isActive }) => (
          <Flex
            align="center"
            gap="2"
            px="3"
            py="2"
            rounded="md"
            fontSize="sm"
            fontWeight="medium"
            whiteSpace="nowrap"
            bg={isActive ? 'brand.subtle' : 'transparent'}
            color={isActive ? 'brand.fg' : 'fg.muted'}
            _hover={{ color: 'fg' }}
          >
            <Icon aria-hidden />
            {label}
          </Flex>
        )}
      </NavLink>
    ))}
  </Flex>
);

const AdminArea = () => {
  const user = useSelector(selectUser);
  const pages =
    user.role === 'admin' ? [...staffPages, ...adminPages] : staffPages;

  return (
    <Container maxW="6xl" py={{ base: '6', md: '10' }}>
      <Grid
        templateColumns={{ base: 'minmax(0, 1fr)', lg: '180px minmax(0, 1fr)' }}
        gap={{ base: '6', lg: '8' }}
      >
        <Sidebar pages={pages} />
        <Box>
          <Routes>
            <Route index element={<Navigate to="dashboard" replace />} />
            {pages.map(({ path, element }) => (
              <Route key={path} path={path} element={element} />
            ))}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Box>
      </Grid>
    </Container>
  );
};

export default AdminArea;
