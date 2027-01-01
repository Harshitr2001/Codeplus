import { Button, Flex, Input } from '@chakra-ui/react';
import { useCallback, useEffect, useState } from 'react';
import { RiSearchLine } from 'react-icons/ri';
import { useDispatch, useSelector } from 'react-redux';
import { addToPlaylist } from '../api/account.js';
import { CourseCard } from '../components/CourseCard.jsx';
import { CourseGrid, CourseGridSkeleton } from '../components/CourseGrid.jsx';
import { Page } from '../components/Page.jsx';
import { LoadError, StateMessage } from '../components/StateMessage.jsx';
import { useAction } from '../hooks/useAction.js';
import { loadCourses } from '../store/coursesSlice.js';
import { loadSession, selectUser } from '../store/sessionSlice.js';
import { CATEGORIES } from '../utils/constants.js';

const SEARCH_DELAY = 300;

const PlaylistButton = ({ course }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const [add, isPending] = useAction(addToPlaylist);

  if (!user || user.playlist.some(item => item.course === course._id)) {
    return null;
  }

  const handleClick = async () => {
    if (await add(course._id)) dispatch(loadSession());
  };

  return (
    <Button size="sm" variant="ghost" loading={isPending} onClick={handleClick}>
      Add to playlist
    </Button>
  );
};

const CategoryFilter = ({ selected, onSelect }) => (
  <Flex gap="2" wrap="wrap" role="group" aria-label="Category">
    {['', ...CATEGORIES].map(category => (
      <Button
        key={category}
        size="sm"
        rounded="full"
        variant={category === selected ? 'solid' : 'outline'}
        aria-pressed={category === selected}
        onClick={() => onSelect(category)}
      >
        {category || 'All'}
      </Button>
    ))}
  </Flex>
);

const CourseResults = ({ onRetry }) => {
  const { status, data, error } = useSelector(state => state.courses.catalogue);

  if (status === 'failed')
    return <LoadError message={error} onRetry={onRetry} />;
  if (!data) return <CourseGridSkeleton count={6} />;
  if (data.length === 0) {
    return (
      <StateMessage icon={RiSearchLine} title="No courses found">
        Try another search word or category.
      </StateMessage>
    );
  }
  return (
    <CourseGrid>
      {data.map(course => (
        <CourseCard
          key={course._id}
          course={course}
          action={<PlaylistButton course={course} />}
        />
      ))}
    </CourseGrid>
  );
};

export const Courses = () => {
  const dispatch = useDispatch();
  const [category, setCategory] = useState('');
  const [keyword, setKeyword] = useState('');

  const load = useCallback(
    () => dispatch(loadCourses({ category, keyword: keyword.trim() })),
    [dispatch, category, keyword]
  );

  // Wait for a pause in typing instead of sending a request for every letter.
  useEffect(() => {
    const timer = setTimeout(load, keyword ? SEARCH_DELAY : 0);
    return () => clearTimeout(timer);
  }, [load, keyword]);

  return (
    <Page title="All courses">
      <Flex direction="column" gap="4" mb="8">
        <Input
          type="search"
          size="lg"
          aria-label="Search courses"
          placeholder="Search a course..."
          value={keyword}
          onChange={event => setKeyword(event.target.value)}
        />
        <CategoryFilter selected={category} onSelect={setCategory} />
      </Flex>
      <CourseResults onRetry={load} />
    </Page>
  );
};
