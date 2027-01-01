import {
  Box,
  Button,
  CloseButton,
  Container,
  Drawer,
  Flex,
  HStack,
  IconButton,
  Portal,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useState } from 'react';
import { RiMenu5Fill } from 'react-icons/ri';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink } from 'react-router';
import { logout, selectUser } from '../store/sessionSlice.js';
import { STAFF_ROLES } from '../utils/constants.js';

const getLinks = user => {
  const isStaff = STAFF_ROLES.includes(user?.role);
  return [
    { to: '/', label: 'Home' },
    { to: '/courses', label: 'Courses' },
    !isStaff && { to: '/request', label: 'Request a course' },
    isStaff && { to: '/admin/dashboard', label: 'Dashboard' },
    user && { to: '/profile', label: 'Profile' },
  ].filter(Boolean);
};

const NavButton = ({ to, label, onClick }) => (
  <NavLink to={to} end={to === '/'} onClick={onClick}>
    {({ isActive }) => (
      <Box
        px="3"
        py="2"
        rounded="md"
        fontSize="sm"
        fontWeight="medium"
        color={isActive ? 'brand.fg' : 'fg.muted'}
        _hover={{ bg: 'bg.muted', color: 'fg' }}
      >
        {label}
      </Box>
    )}
  </NavLink>
);

const AccountActions = ({ user, onNavigate }) => {
  const dispatch = useDispatch();

  if (user) {
    return (
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          dispatch(logout());
          onNavigate?.();
        }}
      >
        Logout
      </Button>
    );
  }
  return (
    <>
      <Button asChild size="sm" variant="ghost" onClick={onNavigate}>
        <Link to="/login">Login</Link>
      </Button>
      <Button asChild size="sm" onClick={onNavigate}>
        <Link to="/register">Sign up</Link>
      </Button>
    </>
  );
};

const Wordmark = () => (
  <Text fontWeight="bold" fontSize="xl" letterSpacing="wide">
    CODEPLUS
  </Text>
);

const MobileMenu = ({ links, user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <Drawer.Root
      open={isOpen}
      onOpenChange={({ open }) => setIsOpen(open)}
      size="xs"
    >
      <Drawer.Trigger asChild>
        <IconButton
          aria-label="Open menu"
          hideFrom="md"
          size="sm"
          rounded="full"
        >
          <RiMenu5Fill />
        </IconButton>
      </Drawer.Trigger>
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content colorPalette="brand">
            <Drawer.Header borderBottomWidth="1px">
              <Drawer.Title>CODEPLUS</Drawer.Title>
            </Drawer.Header>
            <Drawer.Body>
              <Stack as="nav" aria-label="Main" gap="1" py="4">
                {links.map(link => (
                  <NavButton key={link.to} {...link} onClick={close} />
                ))}
              </Stack>
            </Drawer.Body>
            <Drawer.Footer borderTopWidth="1px">
              <AccountActions user={user} onNavigate={close} />
            </Drawer.Footer>
            <Drawer.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Drawer.CloseTrigger>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
};

export const Header = () => {
  const user = useSelector(selectUser);
  const links = getLinks(user);

  return (
    <Box
      as="header"
      position="sticky"
      top="0"
      zIndex="docked"
      bg="bg"
      borderBottomWidth="1px"
    >
      <Container maxW="6xl">
        <Flex h="16" align="center" justify="space-between">
          <Link to="/" aria-label="Codeplus home">
            <Wordmark />
          </Link>
          <HStack as="nav" aria-label="Main" gap="1" hideBelow="md">
            {links.map(link => (
              <NavButton key={link.to} {...link} />
            ))}
            <HStack ml="3">
              <AccountActions user={user} />
            </HStack>
          </HStack>
          <MobileMenu links={links} user={user} />
        </Flex>
      </Container>
    </Box>
  );
};
