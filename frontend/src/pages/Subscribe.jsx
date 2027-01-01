import {
  Alert,
  Box,
  Button,
  Container,
  Heading,
  List,
  Text,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { RiCheckboxCircleFill } from 'react-icons/ri';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router';
import {
  completeTestPayment,
  getPaymentKey,
  startSubscription,
  verifyPayment,
} from '../api/subscription.js';
import { Loader } from '../components/Loader.jsx';
import { Modal } from '../components/Modal.jsx';
import { LoadError, StateMessage } from '../components/StateMessage.jsx';
import { useAction } from '../hooks/useAction.js';
import { loadSession, selectUser } from '../store/sessionSlice.js';
import { MONTHLY_PRICE } from '../utils/constants.js';
import { openRazorpay } from '../utils/razorpay.js';

const PLAN_POINTS = [
  'Every course and lecture on the platform',
  'New lectures as soon as they are published',
  'Cancel whenever you want from your profile',
];

const TestModeNotice = () => (
  <Alert.Root status="warning" colorPalette="yellow" mb="6">
    <Alert.Indicator />
    <Alert.Content>
      <Alert.Title>Local test mode</Alert.Title>
      <Alert.Description>
        Razorpay keys are not set. Checkout is simulated and no money is taken.
      </Alert.Description>
    </Alert.Content>
  </Alert.Root>
);

const TestCheckout = ({ isOpen, isPending, onPay, onFail, onClose }) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title="Test payment"
    footer={
      <>
        <Button variant="outline" onClick={onFail} disabled={isPending}>
          Simulate a failure
        </Button>
        <Button colorPalette="yellow" onClick={onPay} loading={isPending}>
          Simulate payment
        </Button>
      </>
    }
  >
    <Text color="fg.muted">
      This stands in for the Razorpay window while you develop. No money is
      taken.
    </Text>
  </Modal>
);

const Checkout = ({ checkout }) => {
  const user = useSelector(selectUser);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isTestOpen, setIsTestOpen] = useState(false);

  const isTestMode = checkout.mode === 'test';

  const finish = async payment => {
    try {
      const { reference } = await verifyPayment(payment);
      await dispatch(loadSession());
      navigate(`/paymentsuccess?reference=${encodeURIComponent(reference)}`);
    } catch {
      navigate('/paymentfail');
    }
  };

  const [buy, isBuying] = useAction(async () => {
    const { subscriptionId } = await startSubscription();
    if (isTestMode) return setIsTestOpen(true);

    const payment = await openRazorpay({
      key: checkout.key,
      subscriptionId,
      user,
    });
    return payment && finish(payment);
  });

  const [simulate, isSimulating] = useAction(async ({ isValid }) => {
    const { payment } = await completeTestPayment();
    return finish(
      isValid ? payment : { ...payment, razorpay_signature: 'invalid' }
    );
  });

  return (
    <Container maxW="md" py={{ base: '8', md: '16' }}>
      {isTestMode && <TestModeNotice />}
      <Box borderWidth="1px" rounded="lg" overflow="hidden" bg="bg.panel">
        <Box bg="yellow.300" color="gray.900" px="6" py="4">
          <Text fontWeight="semibold">Code Plus Pack</Text>
        </Box>
        <Box p="6">
          <Heading as="h1" size="4xl">
            {MONTHLY_PRICE}
            <Text
              as="span"
              fontSize="md"
              color="fg.muted"
              fontWeight="normal"
              letterSpacing="normal"
            >
              {' '}
              per month
            </Text>
          </Heading>
          <List.Root gap="3" my="6" variant="plain" align="center">
            {PLAN_POINTS.map(point => (
              <List.Item key={point}>
                <List.Indicator asChild color="yellow.300">
                  <RiCheckboxCircleFill />
                </List.Indicator>
                {point}
              </List.Item>
            ))}
          </List.Root>
          <Button
            w="full"
            size="lg"
            colorPalette="yellow"
            loading={isBuying}
            onClick={() => buy()}
          >
            Buy now
          </Button>
        </Box>
      </Box>
      <TestCheckout
        isOpen={isTestOpen}
        isPending={isSimulating}
        onPay={() => simulate({ isValid: true })}
        onFail={() => simulate({ isValid: false })}
        onClose={() => setIsTestOpen(false)}
      />
    </Container>
  );
};

const useCheckout = () => {
  const [state, setState] = useState({ checkout: null, error: null });
  const load = () =>
    getPaymentKey().then(
      checkout => setState({ checkout, error: null }),
      error => setState({ checkout: null, error: error.message })
    );

  useEffect(() => {
    load();
  }, []);

  return { ...state, load };
};

export const Subscribe = () => {
  const user = useSelector(selectUser);
  const { checkout, error, load } = useCheckout();

  if (user.role !== 'user') {
    return (
      <StateMessage title="Subscriptions are for students">
        Your account already has access to the courses you manage.
      </StateMessage>
    );
  }
  if (user.subscription.status === 'active') {
    return (
      <StateMessage
        icon={RiCheckboxCircleFill}
        title="Your subscription is active"
        action={
          <Button asChild>
            <Link to="/courses">Browse courses</Link>
          </Button>
        }
      >
        You can cancel it at any time from your profile.
      </StateMessage>
    );
  }
  if (error) return <LoadError message={error} onRetry={load} />;
  if (!checkout) return <Loader />;
  return <Checkout checkout={checkout} />;
};
