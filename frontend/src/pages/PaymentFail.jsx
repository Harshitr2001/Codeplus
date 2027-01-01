import { Button } from '@chakra-ui/react';
import { RiErrorWarningFill } from 'react-icons/ri';
import { Link } from 'react-router';
import { StateMessage } from '../components/StateMessage.jsx';

export const PaymentFail = () => (
  <StateMessage
    icon={RiErrorWarningFill}
    title="Payment failed"
    action={
      <Button asChild colorPalette="yellow">
        <Link to="/subscribe">Try again</Link>
      </Button>
    }
  >
    The payment could not be confirmed, so your subscription is not active.
  </StateMessage>
);
