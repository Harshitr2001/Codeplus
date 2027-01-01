import { Box, Button, Heading, Text, VStack } from '@chakra-ui/react';

/** Fills the place of content that is empty, failed or finished. */
export const StateMessage = ({ icon: Icon, title, children, action }) => (
  <VStack gap="4" py="16" px="4" textAlign="center">
    {Icon && (
      <Box color="fg.subtle" fontSize="5xl">
        <Icon aria-hidden />
      </Box>
    )}
    <Heading as="h2" size="xl">
      {title}
    </Heading>
    {children && (
      <Text color="fg.muted" maxW="md">
        {children}
      </Text>
    )}
    {action}
  </VStack>
);

export const LoadError = ({ message, onRetry }) => (
  <StateMessage
    title="This could not be loaded"
    action={
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    }
  >
    {message}
  </StateMessage>
);
