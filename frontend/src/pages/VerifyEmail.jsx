import { Button } from '@chakra-ui/react';
import { RiMailCheckLine } from 'react-icons/ri';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router';
import { verifyEmail } from '../api/account.js';
import { StateMessage } from '../components/StateMessage.jsx';
import { useAction } from '../hooks/useAction.js';
import { loadSession, selectUser } from '../store/sessionSlice.js';

export const VerifyEmail = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const [verify, isPending] = useAction(verifyEmail);

  const handleClick = async () => {
    if (!(await verify(token))) return;
    if (user) await dispatch(loadSession());
    navigate(user ? '/profile' : '/login');
  };

  // A button instead of an automatic request: mail scanners open links and would use up the token.
  return (
    <StateMessage
      icon={RiMailCheckLine}
      title="Confirm your email"
      action={
        <Button onClick={handleClick} loading={isPending}>
          Verify email
        </Button>
      }
    >
      One click and your email address is verified.
    </StateMessage>
  );
};
