import { Box, Button, Container, Flex, Heading, Text } from '@chakra-ui/react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router';
import { CourseCard } from '../components/CourseCard.jsx';
import { CourseGrid } from '../components/CourseGrid.jsx';
import { loadCourses } from '../store/coursesSlice.js';
import { MONTHLY_PRICE } from '../utils/constants.js';

const LATEST_COUNT = 3;

const LatestCourses = () => {
  const dispatch = useDispatch();
  const courses = useSelector(state => state.courses.catalogue.data);

  useEffect(() => {
    dispatch(loadCourses());
  }, [dispatch]);

  if (!courses?.length) return null;
  return (
    <Box as="section" py="12">
      <Flex justify="space-between" align="center" mb="6">
        <Heading as="h2" size="2xl">
          Latest courses
        </Heading>
        <Button asChild variant="ghost" size="sm">
          <Link to="/courses">See all</Link>
        </Button>
      </Flex>
      <CourseGrid>
        {courses.slice(0, LATEST_COUNT).map(course => (
          <CourseCard key={course._id} course={course} />
        ))}
      </CourseGrid>
    </Box>
  );
};

export const Home = () => (
  <Container maxW="6xl">
    <Box
      as="section"
      py={{ base: '16', md: '24' }}
      textAlign="center"
      borderBottomWidth="1px"
    >
      <Heading as="h1" size={{ base: '4xl', md: '6xl' }} fontWeight="bold">
        NOW LEARN THE BEST
      </Heading>
      <Text mt="4" fontSize={{ base: 'lg', md: 'xl' }} color="fg.muted">
        Best courses at one go. One plan, {MONTHLY_PRICE} a month, every course.
      </Text>
      <Button asChild size="lg" mt="8">
        <Link to="/courses">View courses</Link>
      </Button>
    </Box>
    <LatestCourses />
  </Container>
);
