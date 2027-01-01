import { Box, Container, Heading, Text } from '@chakra-ui/react';

export const Page = ({ title, description, actions, children }) => (
  <Container maxW="6xl" py={{ base: '8', md: '12' }}>
    <PageHeading title={title} description={description} actions={actions} />
    {children}
  </Container>
);

export const PageHeading = ({ title, description, actions }) => (
  <Box
    mb="8"
    display="flex"
    flexWrap="wrap"
    gap="4"
    justifyContent="space-between"
    alignItems="flex-end"
  >
    <Box>
      <Heading as="h1" size={{ base: '3xl', md: '4xl' }}>
        {title}
      </Heading>
      {description && (
        <Text mt="2" color="fg.muted">
          {description}
        </Text>
      )}
    </Box>
    {actions}
  </Box>
);

/** A narrow page holding one form or one message. */
export const FormPage = ({ title, description, children }) => (
  <Container maxW="md" py={{ base: '8', md: '16' }}>
    <PageHeading title={title} description={description} />
    {children}
  </Container>
);
