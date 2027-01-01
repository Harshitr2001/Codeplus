import { Button } from '@chakra-ui/react';
import { RiErrorWarningFill } from 'react-icons/ri';
import { Link } from 'react-router';
import { StateMessage } from '../components/StateMessage.jsx';

export const NotFound = () => (
  <StateMessage
    icon={RiErrorWarningFill}
    title="Page not found"
    action={
      <Button asChild variant="outline">
        <Link to="/">Go to home</Link>
      </Button>
    }
  />
);
