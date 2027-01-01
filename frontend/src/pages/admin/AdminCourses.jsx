import { Box, Button, Flex, Image, Table, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { RiDeleteBin7Fill, RiFilmLine } from 'react-icons/ri';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router';
import { mediaUrl } from '../../api/client.js';
import { deleteCourse } from '../../api/courses.js';
import { ConfirmButton } from '../../components/ConfirmButton.jsx';
import { Loader } from '../../components/Loader.jsx';
import { PageHeading } from '../../components/Page.jsx';
import { LoadError, StateMessage } from '../../components/StateMessage.jsx';
import { useAction } from '../../hooks/useAction.js';
import { loadManagedCourses } from '../../store/coursesSlice.js';
import { formatRevenue } from '../../utils/constants.js';
import { LecturesModal } from './LecturesModal.jsx';

const CourseRow = ({ course, onOpenLectures }) => {
  const dispatch = useDispatch();
  const [remove, isPending] = useAction(deleteCourse);

  const handleDelete = async () => {
    if (await remove(course._id)) await dispatch(loadManagedCourses());
  };

  return (
    <Table.Row bg="transparent">
      <Table.Cell>
        <Flex align="center" gap="4" whiteSpace="nowrap">
          <Image
            src={mediaUrl(course.poster.url)}
            alt=""
            w="24"
            flexShrink={0}
            aspectRatio={16 / 9}
            objectFit="cover"
            rounded="md"
          />
          <Box>
            <Text fontWeight="medium">{course.title}</Text>
            <Text color="fg.muted" fontSize="sm">
              {course.category}
            </Text>
          </Box>
        </Flex>
      </Table.Cell>
      <Table.Cell whiteSpace="nowrap">
        {course.createdBy?.name ?? 'Deleted account'}
      </Table.Cell>
      <Table.Cell textAlign="end">{course.numOfVideos}</Table.Cell>
      <Table.Cell textAlign="end">{course.views}</Table.Cell>
      <Table.Cell textAlign="end">{formatRevenue(course.views)}</Table.Cell>
      <Table.Cell>
        <Flex gap="1" justify="flex-end">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onOpenLectures(course)}
          >
            Lectures
          </Button>
          <ConfirmButton
            title={`Delete ${course.title}?`}
            question="The course and all its lectures are removed for good."
            confirmLabel="Delete course"
            onConfirm={handleDelete}
            isPending={isPending}
            size="sm"
            variant="ghost"
            px="2"
            aria-label={`Delete ${course.title}`}
          >
            <RiDeleteBin7Fill />
          </ConfirmButton>
        </Flex>
      </Table.Cell>
    </Table.Row>
  );
};

const CoursesTable = ({ courses, onOpenLectures }) => (
  <Table.ScrollArea borderWidth="1px" rounded="lg" bg="bg.panel">
    <Table.Root>
      <Table.Header>
        <Table.Row bg="bg.muted">
          <Table.ColumnHeader>Course</Table.ColumnHeader>
          <Table.ColumnHeader>Creator</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">Lectures</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">Views</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">Revenue</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">Actions</Table.ColumnHeader>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {courses.map(course => (
          <CourseRow
            key={course._id}
            course={course}
            onOpenLectures={onOpenLectures}
          />
        ))}
      </Table.Body>
    </Table.Root>
  </Table.ScrollArea>
);

export const AdminCourses = () => {
  const dispatch = useDispatch();
  const [openCourse, setOpenCourse] = useState(null);
  const { status, data, error } = useSelector(state => state.courses.managed);

  useEffect(() => {
    dispatch(loadManagedCourses());
  }, [dispatch]);

  if (status === 'failed') {
    return (
      <LoadError
        message={error}
        onRetry={() => dispatch(loadManagedCourses())}
      />
    );
  }
  if (!data) return <Loader />;

  const totalViews = data.reduce((sum, course) => sum + course.views, 0);

  return (
    <>
      <PageHeading
        title="Courses"
        description={`Total revenue ${formatRevenue(totalViews)} from ${totalViews.toLocaleString()} views`}
      />
      {data.length === 0 ? (
        <StateMessage
          icon={RiFilmLine}
          title="No courses yet"
          action={
            <Button asChild>
              <Link to="/admin/createcourse">Create course</Link>
            </Button>
          }
        />
      ) : (
        <CoursesTable courses={data} onOpenLectures={setOpenCourse} />
      )}
      {openCourse && (
        <LecturesModal
          course={openCourse}
          onClose={() => setOpenCourse(null)}
        />
      )}
    </>
  );
};
