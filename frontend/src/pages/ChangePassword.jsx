import { Button, Stack } from '@chakra-ui/react';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router';
import { changePassword } from '../api/account.js';
import { TextField } from '../components/fields.jsx';
import { FormPage } from '../components/Page.jsx';
import { useAction } from '../hooks/useAction.js';
import { startSession } from '../store/sessionSlice.js';
import { PASSWORD_MIN_LENGTH } from '../utils/constants.js';

export const ChangePassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submit, isPending] = useAction(changePassword);

  const handleSubmit = async event => {
    event.preventDefault();
    const session = await submit({ oldPassword, newPassword });
    if (!session) return;
    dispatch(startSession(session));
    navigate('/profile');
  };

  return (
    <FormPage title="Change password">
      <form onSubmit={handleSubmit}>
        <Stack gap="5">
          <TextField
            label="Old password"
            type="password"
            autoComplete="current-password"
            value={oldPassword}
            onChange={event => setOldPassword(event.target.value)}
          />
          <TextField
            label="New password"
            type="password"
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            hint={`At least ${PASSWORD_MIN_LENGTH} characters`}
            value={newPassword}
            onChange={event => setNewPassword(event.target.value)}
          />
          <Button type="submit" loading={isPending}>
            Change password
          </Button>
        </Stack>
      </form>
    </FormPage>
  );
};
