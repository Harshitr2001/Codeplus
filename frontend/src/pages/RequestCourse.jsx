import { Button, Stack } from '@chakra-ui/react';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { requestCourse } from '../api/account.js';
import { TextAreaField, TextField } from '../components/fields.jsx';
import { Loader } from '../components/Loader.jsx';
import { FormPage } from '../components/Page.jsx';
import { useAction } from '../hooks/useAction.js';

const RequestForm = ({ user }) => {
  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    course: '',
  });
  const [submit, isPending] = useAction(requestCourse);

  const bind = name => ({
    value: form[name],
    onChange: event => setForm({ ...form, [name]: event.target.value }),
  });

  const handleSubmit = async event => {
    event.preventDefault();
    if (await submit(form)) setForm({ ...form, course: '' });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="5">
        <TextField label="Name" autoComplete="name" {...bind('name')} />
        <TextField
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          {...bind('email')}
        />
        <TextAreaField
          label="Course"
          placeholder="What would you like to learn?"
          maxLength={2000}
          {...bind('course')}
        />
        <Button type="submit" loading={isPending}>
          Send request
        </Button>
      </Stack>
    </form>
  );
};

export const RequestCourse = () => {
  const { status, user } = useSelector(state => state.session);

  if (status === 'checking') return <Loader />;
  return (
    <FormPage
      title="Request a new course"
      description="Tell us what is missing from the catalogue."
    >
      <RequestForm key={user?._id} user={user} />
    </FormPage>
  );
};
