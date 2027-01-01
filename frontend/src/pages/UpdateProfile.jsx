import { Button, Stack } from '@chakra-ui/react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { updateProfile } from '../api/account.js';
import { TextField } from '../components/fields.jsx';
import { FormPage } from '../components/Page.jsx';
import { useAction } from '../hooks/useAction.js';
import { loadSession, selectUser } from '../store/sessionSlice.js';

export const UpdateProfile = () => {
  const user = useSelector(selectUser);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [submit, isPending] = useAction(updateProfile);

  const handleSubmit = async event => {
    event.preventDefault();
    if (!(await submit({ name, email }))) return;
    await dispatch(loadSession());
    navigate('/profile');
  };

  return (
    <FormPage title="Update profile">
      <form onSubmit={handleSubmit}>
        <Stack gap="5">
          <TextField
            label="Name"
            autoComplete="name"
            maxLength={80}
            value={name}
            onChange={event => setName(event.target.value)}
          />
          <TextField
            label="Email address"
            type="email"
            autoComplete="email"
            hint="A new address takes effect after you confirm it by email."
            value={email}
            onChange={event => setEmail(event.target.value)}
          />
          <Button type="submit" loading={isPending}>
            Update
          </Button>
        </Stack>
      </form>
    </FormPage>
  );
};
