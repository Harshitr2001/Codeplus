import { Button, Stack } from '@chakra-ui/react';
import { useState } from 'react';
import { requestPasswordReset } from '../api/account.js';
import { TextField } from '../components/fields.jsx';
import { FormPage } from '../components/Page.jsx';
import { useAction } from '../hooks/useAction.js';

export const ForgetPassword = () => {
  const [email, setEmail] = useState('');
  const [submit, isPending] = useAction(requestPasswordReset);

  const handleSubmit = event => {
    event.preventDefault();
    submit(email);
  };

  return (
    <FormPage
      title="Forgot your password?"
      description="Enter your email and we will send you a link to choose a new one."
    >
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
          <Button type="submit" loading={isPending}>
            Send reset link
          </Button>
        </Stack>
      </form>
    </FormPage>
  );
};
