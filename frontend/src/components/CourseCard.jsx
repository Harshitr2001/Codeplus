import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Image,
  Stack,
  Text,
} from '@chakra-ui/react';
import { Link } from 'react-router';
import { mediaUrl } from '../api/client.js';

const pluralise = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export const CourseCard = ({ course, action }) => (
  <Flex
    as="article"
    direction="column"
    bg="bg.panel"
    borderWidth="1px"
    rounded="lg"
    overflow="hidden"
  >
    <Image
      src={mediaUrl(course.poster.url)}
      alt=""
      aspectRatio={16 / 9}
      w="full"
      objectFit="cover"
      bg="bg.muted"
    />
    <Stack p="5" gap="3" flex="1">
      <Badge alignSelf="flex-start" variant="subtle">
        {course.category}
      </Badge>
      <Heading as="h3" size="md" lineClamp={2}>
        {course.title}
      </Heading>
      <Text color="fg.muted" fontSize="sm" lineClamp={3}>
        {course.description}
      </Text>
      <Text color="fg.subtle" fontSize="sm">
        By {course.createdBy?.name ?? 'Codeplus'} ·{' '}
        {pluralise(course.numOfVideos, 'lecture')} ·{' '}
        {pluralise(course.views, 'view')}
      </Text>
      <Box flex="1" />
      <Flex gap="2" wrap="wrap">
        <Button asChild size="sm">
          <Link
            to={`/course/${course._id}`}
            aria-label={`Watch ${course.title}`}
          >
            Watch now
          </Link>
        </Button>
        {action}
      </Flex>
    </Stack>
  </Flex>
);
