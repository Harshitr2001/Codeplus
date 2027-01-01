import { Button, Link as ChakraLink, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useLocation } from 'react-router';
import { login } from '../api/account.js';
import { TextField } from '../components/fields.jsx';
import { FormPage } from '../components/Page.jsx';
import { useAction } from '../hooks/useAction.js';
import { startSession } from '../store/sessionSlice.js';

export const Login = () => {
  const dispatch = useDispatch();
  const { state } = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submit, isPending] = useAction(login);

  const handleSubmit = async event => {
    event.preventDefault();
    const session = await submit({ email, password });
    if (session) dispatch(startSession(session));
  };

  return (
    <FormPage title="Welcome to Codeplus">
      <form onSubmit={handleSubmit}>
        <Stack gap="5">
          <TextField
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={event => setEmail(event.target.value)}
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={event => setPassword(event.target.value)}
          />
          <ChakraLink asChild alignSelf="flex-start" fontSize="sm">
            <Link to="/forgetpassword">Forgot your password?</Link>
          </ChakraLink>
          <Button type="submit" loading={isPending}>
            Login
          </Button>
          <Text color="fg.muted">
            New here?{' '}
            <ChakraLink asChild color="brand.fg">
              <Link to="/register" state={state}>
                Sign up
              </Link>
            </ChakraLink>
          </Text>
        </Stack>
      </form>
    </FormPage>
  );
};
