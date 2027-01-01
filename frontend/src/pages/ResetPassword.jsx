import { Button, Stack } from '@chakra-ui/react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { resetPassword } from '../api/account.js';
import { TextField } from '../components/fields.jsx';
import { FormPage } from '../components/Page.jsx';
import { useAction } from '../hooks/useAction.js';
import { PASSWORD_MIN_LENGTH } from '../utils/constants.js';

export const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [submit, isPending] = useAction(resetPassword);

  const handleSubmit = async event => {
    event.preventDefault();
    if (await submit({ token, password })) navigate('/login');
  };

  return (
    <FormPage title="Choose a new password">
      <form onSubmit={handleSubmit}>
        <Stack gap="5">
          <TextField
            label="New password"
            type="password"
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            hint={`At least ${PASSWORD_MIN_LENGTH} characters`}
            value={password}
            onChange={event => setPassword(event.target.value)}
          />
          <Button type="submit" loading={isPending}>
            Reset password
          </Button>
        </Stack>
      </form>
    </FormPage>
  );
};
