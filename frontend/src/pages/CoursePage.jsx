import {
  AspectRatio,
  Box,
  Button,
  Container,
  Grid,
  Heading,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { RiFilmLine, RiLockLine } from 'react-icons/ri';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate, useParams } from 'react-router';
import { mediaUrl } from '../api/client.js';
import { Loader } from '../components/Loader.jsx';
import { LoadError, StateMessage } from '../components/StateMessage.jsx';
import { lecturesCleared, loadLectures } from '../store/coursesSlice.js';
import { selectUser } from '../store/sessionSlice.js';

const LectureList = ({ lectures, current, onSelect }) => (
  <Stack
    as="ol"
    listStyleType="none"
    alignSelf="start"
    gap="0"
    borderWidth="1px"
    rounded="lg"
    overflow="hidden"
    bg="bg.panel"
    aria-label="Lectures"
  >
    {lectures.map((lecture, index) => (
      <Box as="li" key={lecture._id} _notLast={{ borderBottomWidth: '1px' }}>
        <Box
          as="button"
          w="full"
          px="4"
          py="3"
          textAlign="left"
          cursor="pointer"
          bg={index === current ? 'brand.subtle' : 'transparent'}
          _hover={{ bg: index === current ? 'brand.subtle' : 'bg.muted' }}
          aria-current={index === current ? 'true' : undefined}
          onClick={() => onSelect(index)}
        >
          <Text
            fontWeight={index === current ? 'semibold' : 'normal'}
            lineClamp={2}
          >
            {index + 1}. {lecture.title}
          </Text>
        </Box>
      </Box>
    ))}
  </Stack>
);

const Player = ({ title, lectures }) => {
  const [current, setCurrent] = useState(0);
  const lecture = lectures[current];

  return (
    <Container maxW="6xl" py={{ base: '6', md: '10' }}>
      <Text color="fg.muted" mb="4">
        {title}
      </Text>
      <Grid templateColumns={{ base: '1fr', lg: '3fr 1fr' }} gap="6">
        <Box minW="0">
          <AspectRatio ratio={16 / 9} bg="black" rounded="lg" overflow="hidden">
            <video
              key={lecture._id}
              src={mediaUrl(lecture.video.url)}
              controls
              controlsList="nodownload noremoteplayback"
              disablePictureInPicture
              disableRemotePlayback
            />
          </AspectRatio>
          <Heading as="h1" size="2xl" mt="6">
            {current + 1}. {lecture.title}
          </Heading>
          <Text mt="3" color="fg.muted">
            {lecture.description}
          </Text>
        </Box>
        <LectureList
          lectures={lectures}
          current={current}
          onSelect={setCurrent}
        />
      </Grid>
    </Container>
  );
};

export const CoursePage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const { status, data, error } = useSelector(state => state.courses.lectures);

  // The API makes the real decision. This only saves students a failed request.
  const needsSubscription =
    user.role === 'user' && user.subscription.status !== 'active';

  useEffect(() => {
    if (needsSubscription) return undefined;
    dispatch(loadLectures(id));
    return () => dispatch(lecturesCleared());
  }, [dispatch, id, needsSubscription]);

  if (needsSubscription) return <Navigate to="/subscribe" replace />;
  if (status === 'failed' && user.role === 'faculty') {
    return (
      <StateMessage
        icon={RiLockLine}
        title="You cannot open this course"
        action={
          <Button asChild>
            <Link to="/admin/courses">My courses</Link>
          </Button>
        }
      >
        Faculty accounts can watch the courses they created.
      </StateMessage>
    );
  }
  if (status === 'failed') {
    return (
      <LoadError message={error} onRetry={() => dispatch(loadLectures(id))} />
    );
  }
  if (!data) return <Loader />;
  if (data.lectures.length === 0) {
    return (
      <StateMessage icon={RiFilmLine} title="No lectures yet">
        The first lecture of {data.title} has not been published.
      </StateMessage>
    );
  }
  return <Player title={data.title} lectures={data.lectures} />;
};
