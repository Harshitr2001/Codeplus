import { Button } from '@chakra-ui/react';
import { RiCheckboxCircleFill } from 'react-icons/ri';
import { useSelector } from 'react-redux';
import { Link, Navigate, useSearchParams } from 'react-router';
import { StateMessage } from '../components/StateMessage.jsx';
import { selectUser } from '../store/sessionSlice.js';

export const PaymentSuccess = () => {
  const [params] = useSearchParams();
  const user = useSelector(selectUser);

  if (user.subscription.status !== 'active') {
    return <Navigate to="/subscribe" replace />;
  }
  return (
    <StateMessage
      icon={RiCheckboxCircleFill}
      title="You have the Code Plus Pack"
      action={
        <Button asChild>
          <Link to="/courses">Start learning</Link>
        </Button>
      }
    >
      Your payment went through and every course is open to you. Reference:{' '}
      {params.get('reference')}
    </StateMessage>
  );
};
