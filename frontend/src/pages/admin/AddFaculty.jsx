import { Box, Button, Stack } from '@chakra-ui/react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { addFaculty } from '../../api/admin.js';
import { FileField, TextField } from '../../components/fields.jsx';
import { PageHeading } from '../../components/Page.jsx';
import { UserAvatar } from '../../components/UserAvatar.jsx';
import { useAction } from '../../hooks/useAction.js';
import { usePreviewUrl } from '../../hooks/usePreviewUrl.js';
import { PASSWORD_MIN_LENGTH } from '../../utils/constants.js';

export const AddFaculty = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [avatar, setAvatar] = useState(null);
  const [submit, isPending] = useAction(addFaculty);
  const preview = usePreviewUrl(avatar);

  const bind = name => ({
    value: form[name],
    onChange: event => setForm({ ...form, [name]: event.target.value }),
  });

  const handleSubmit = async event => {
    event.preventDefault();
    if (await submit({ ...form, file: avatar })) navigate('/admin/users');
  };

  return (
    <>
      <PageHeading
        title="Add faculty"
        description="Creates a verified account that can publish courses straight away."
      />
      <Box maxW="lg">
        <form onSubmit={handleSubmit}>
          <Stack gap="5">
            <TextField
              label="Name"
              autoComplete="off"
              maxLength={80}
              {...bind('name')}
            />
            <TextField
              label="Email address"
              type="email"
              autoComplete="off"
              {...bind('email')}
            />
            <TextField
              label="Password"
              type="password"
              autoComplete="new-password"
              minLength={PASSWORD_MIN_LENGTH}
              hint="Ask them to change it after the first login"
              {...bind('password')}
            />
            <FileField
              label="Profile picture"
              accept="image/*"
              hint="Up to 5 MB"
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
            <Button type="submit" loading={isPending} disabled={!avatar}>
              Add faculty
            </Button>
          </Stack>
        </form>
      </Box>
    </>
  );
};
