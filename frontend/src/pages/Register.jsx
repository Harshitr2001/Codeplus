import {
  Button,
  Checkbox,
  Link as ChakraLink,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useState } from 'react';
import { RiMailSendLine } from 'react-icons/ri';
import { Link } from 'react-router';
import { register } from '../api/account.js';
import { FileField, SelectField, TextField } from '../components/fields.jsx';
import { FormPage } from '../components/Page.jsx';
import { StateMessage } from '../components/StateMessage.jsx';
import { UserAvatar } from '../components/UserAvatar.jsx';
import { useAction } from '../hooks/useAction.js';
import { usePreviewUrl } from '../hooks/usePreviewUrl.js';
import { DEPARTMENTS, PASSWORD_MIN_LENGTH } from '../utils/constants.js';

const emptyForm = {
  name: '',
  email: '',
  password: '',
  department: '',
  isFaculty: false,
};

export const Register = () => {
  const [form, setForm] = useState(emptyForm);
  const [avatar, setAvatar] = useState(null);
  const [isDone, setIsDone] = useState(false);
  const [submit, isPending] = useAction(register);
  const preview = usePreviewUrl(avatar);

  const bind = name => ({
    value: form[name],
    onChange: event => setForm({ ...form, [name]: event.target.value }),
  });

  const handleSubmit = async event => {
    event.preventDefault();
    const values = avatar ? { ...form, file: avatar } : form;
    if (await submit(values)) setIsDone(true);
  };

  if (isDone) {
    return (
      <StateMessage
        icon={RiMailSendLine}
        title="Check your email"
        action={
          <Button asChild>
            <Link to="/login">Go to login</Link>
          </Button>
        }
      >
        We sent a link to {form.email}. Open it to verify your account, then log
        in.
      </StateMessage>
    );
  }

  return (
    <FormPage title="Create your account">
      <form onSubmit={handleSubmit}>
        <Stack gap="5">
          <TextField
            label="Name"
            autoComplete="name"
            maxLength={80}
            {...bind('name')}
          />
          <TextField
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...bind('email')}
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            hint={`At least ${PASSWORD_MIN_LENGTH} characters`}
            {...bind('password')}
          />
          <SelectField
            label="Department"
            required={false}
            placeholder="Choose your department"
            options={DEPARTMENTS}
            {...bind('department')}
          />
          <FileField
            label="Profile picture"
            required={false}
            accept="image/*"
            hint="Optional, up to 5 MB"
            file={avatar}
            onChange={setAvatar}
          />
          {preview && (
            <UserAvatar
              name={form.name}
              src={preview}
              boxSize="24"
              alignSelf="center"
            />
          )}
          <Checkbox.Root
            alignItems="flex-start"
            checked={form.isFaculty}
            onCheckedChange={({ checked }) =>
              setForm({ ...form, isFaculty: checked === true })
            }
          >
            <Checkbox.HiddenInput />
            <Checkbox.Control mt="0.5" />
            <Checkbox.Label>
              I want to teach
              <Text color="fg.muted" fontWeight="normal">
                An admin reviews faculty requests.
              </Text>
            </Checkbox.Label>
          </Checkbox.Root>
          <Button type="submit" loading={isPending}>
            Sign up
          </Button>
          <Text color="fg.muted">
            Already signed up?{' '}
            <ChakraLink asChild color="brand.fg">
              <Link to="/login">Log in</Link>
            </ChakraLink>
          </Text>
        </Stack>
      </form>
    </FormPage>
  );
};
