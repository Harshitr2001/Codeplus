import {
  Box,
  Button,
  Flex,
  Grid,
  Heading,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { RiDeleteBin7Fill } from 'react-icons/ri';
import { useDispatch, useSelector } from 'react-redux';
import { addLecture, deleteLecture } from '../../api/courses.js';
import { ConfirmButton } from '../../components/ConfirmButton.jsx';
import {
  FileField,
  TextAreaField,
  TextField,
} from '../../components/fields.jsx';
import { Loader } from '../../components/Loader.jsx';
import { Modal } from '../../components/Modal.jsx';
import { LoadError } from '../../components/StateMessage.jsx';
import { useAction } from '../../hooks/useAction.js';
import { usePreviewUrl } from '../../hooks/usePreviewUrl.js';
import {
  lecturesCleared,
  loadLectures,
  loadManagedCourses,
} from '../../store/coursesSlice.js';

const LectureItem = ({ lecture, number, courseId, onChange }) => {
  const [remove, isPending] = useAction(deleteLecture);

  const handleDelete = async () => {
    if (await remove({ courseId, lectureId: lecture._id })) await onChange();
  };

  return (
    <Flex
      borderWidth="1px"
      rounded="lg"
      p="4"
      gap="3"
      justify="space-between"
      align="flex-start"
    >
      <Box minW="0">
        <Text fontWeight="medium">
          {number}. {lecture.title}
        </Text>
        <Text color="fg.muted" fontSize="sm">
          {lecture.description}
        </Text>
      </Box>
      <ConfirmButton
        title={`Delete ${lecture.title}?`}
        question="The lecture and its video are removed for good."
        confirmLabel="Delete lecture"
        onConfirm={handleDelete}
        isPending={isPending}
        size="sm"
        variant="ghost"
        px="2"
        aria-label={`Delete ${lecture.title}`}
      >
        <RiDeleteBin7Fill />
      </ConfirmButton>
    </Flex>
  );
};

const LectureList = ({ courseId, onChange }) => {
  const dispatch = useDispatch();
  const { status, data, error } = useSelector(state => state.courses.lectures);

  if (status === 'failed') {
    return (
      <LoadError
        message={error}
        onRetry={() => dispatch(loadLectures(courseId))}
      />
    );
  }
  if (!data) return <Loader />;
  if (data.lectures.length === 0) {
    return <Text color="fg.muted">No lectures yet.</Text>;
  }
  return (
    <Stack gap="3">
      {data.lectures.map((lecture, index) => (
        <LectureItem
          key={lecture._id}
          lecture={lecture}
          number={index + 1}
          courseId={courseId}
          onChange={onChange}
        />
      ))}
    </Stack>
  );
};

const AddLectureForm = ({ courseId, onChange }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [video, setVideo] = useState(null);
  const [submit, isPending] = useAction(addLecture);
  const preview = usePreviewUrl(video);

  const handleSubmit = async event => {
    event.preventDefault();
    if (!(await submit({ courseId, title, description, file: video }))) return;
    setTitle('');
    setDescription('');
    setVideo(null);
    await onChange();
  };

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="4">
        <TextField
          label="Title"
          maxLength={120}
          value={title}
          onChange={event => setTitle(event.target.value)}
        />
        <TextAreaField
          label="Description"
          maxLength={1000}
          value={description}
          onChange={event => setDescription(event.target.value)}
        />
        <FileField
          label="Video"
          accept="video/mp4"
          hint="MP4, up to 100 MB"
          file={video}
          onChange={setVideo}
        />
        {preview && <video src={preview} controls aria-label="Video preview" />}
        <Button type="submit" loading={isPending} disabled={!video}>
          Upload
        </Button>
      </Stack>
    </form>
  );
};

export const LecturesModal = ({ course, onClose }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(loadLectures(course._id));
    return () => dispatch(lecturesCleared());
  }, [dispatch, course._id]);

  const refresh = () =>
    Promise.all([
      dispatch(loadLectures(course._id)),
      dispatch(loadManagedCourses()),
    ]);

  return (
    <Modal isOpen onClose={onClose} title={course.title} size="xl">
      <Grid
        templateColumns={{ base: 'minmax(0, 1fr)', md: 'minmax(0, 3fr) 2fr' }}
        gap="8"
      >
        <Box as="section">
          <Heading as="h3" size="md" mb="4">
            Lectures
          </Heading>
          <LectureList courseId={course._id} onChange={refresh} />
        </Box>
        <Box as="section">
          <Heading as="h3" size="md" mb="4">
            Add lecture
          </Heading>
          <AddLectureForm courseId={course._id} onChange={refresh} />
        </Box>
      </Grid>
    </Modal>
  );
};
