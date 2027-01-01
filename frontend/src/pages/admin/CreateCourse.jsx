import { Box, Button, Image, Stack } from '@chakra-ui/react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { createCourse } from '../../api/courses.js';
import {
  FileField,
  SelectField,
  TextAreaField,
  TextField,
} from '../../components/fields.jsx';
import { PageHeading } from '../../components/Page.jsx';
import { useAction } from '../../hooks/useAction.js';
import { usePreviewUrl } from '../../hooks/usePreviewUrl.js';
import { CATEGORIES } from '../../utils/constants.js';

export const CreateCourse = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
  });
  const [poster, setPoster] = useState(null);
  const [submit, isPending] = useAction(createCourse);
  const preview = usePreviewUrl(poster);

  const bind = name => ({
    value: form[name],
    onChange: event => setForm({ ...form, [name]: event.target.value }),
  });

  const handleSubmit = async event => {
    event.preventDefault();
    if (await submit({ ...form, file: poster })) navigate('/admin/courses');
  };

  return (
    <>
      <PageHeading
        title="Create course"
        description="You can add lectures once the course exists."
      />
      <Box maxW="lg">
        <form onSubmit={handleSubmit}>
          <Stack gap="5">
            <TextField label="Title" maxLength={120} {...bind('title')} />
            <TextAreaField
              label="Description"
              maxLength={1000}
              {...bind('description')}
            />
            <SelectField
              label="Category"
              placeholder="Choose a category"
              options={CATEGORIES}
              {...bind('category')}
            />
            <FileField
              label="Poster"
              accept="image/*"
              hint="A wide picture (16:9) works best, up to 5 MB"
              file={poster}
              onChange={setPoster}
            />
            {preview && (
              <Image
                src={preview}
                alt="Poster preview"
                aspectRatio={16 / 9}
                objectFit="cover"
                rounded="lg"
              />
            )}
            <Button type="submit" loading={isPending} disabled={!poster}>
              Create course
            </Button>
          </Stack>
        </form>
      </Box>
    </>
  );
};
