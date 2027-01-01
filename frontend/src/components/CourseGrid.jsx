import { SimpleGrid, Skeleton } from '@chakra-ui/react';

export const CourseGrid = ({ children }) => (
  <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap="6">
    {children}
  </SimpleGrid>
);

export const CourseGridSkeleton = ({ count }) => (
  <CourseGrid>
    {Array.from({ length: count }, (_, index) => (
      <Skeleton key={index} h="96" rounded="lg" />
    ))}
  </CourseGrid>
);
