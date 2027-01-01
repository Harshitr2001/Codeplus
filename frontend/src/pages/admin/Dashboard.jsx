import {
  Box,
  Flex,
  Grid,
  Heading,
  Progress,
  SimpleGrid,
  Text,
} from '@chakra-ui/react';
import { useEffect } from 'react';
import { RiArrowDownLine, RiArrowUpLine } from 'react-icons/ri';
import { useDispatch, useSelector } from 'react-redux';
import { Loader } from '../../components/Loader.jsx';
import { PageHeading } from '../../components/Page.jsx';
import { LoadError } from '../../components/StateMessage.jsx';
import { loadStats } from '../../store/adminSlice.js';
import { SubscribersChart, ViewsChart } from './charts.jsx';

const Panel = ({ title, children, ...props }) => (
  <Box
    bg="bg.panel"
    borderWidth="1px"
    rounded="lg"
    p={{ base: '4', md: '6' }}
    minW="0"
    {...props}
  >
    <Heading as="h2" size="md" mb="4" color="fg.muted" fontWeight="medium">
      {title}
    </Heading>
    {children}
  </Box>
);

const Change = ({ percentage, isGrowth }) => {
  if (percentage === null) {
    return (
      <Text fontSize="sm" color="fg.muted">
        No figures for last month
      </Text>
    );
  }
  const Arrow = isGrowth ? RiArrowUpLine : RiArrowDownLine;
  return (
    <>
      <Flex align="center" gap="1" fontSize="sm" color="fg.muted">
        <Box color={isGrowth ? 'green.300' : 'red.300'}>
          <Arrow aria-label={isGrowth ? 'Up' : 'Down'} />
        </Box>
        {Math.abs(percentage)}% since last month
      </Flex>
      <Progress.Root
        mt="3"
        size="xs"
        colorPalette={isGrowth ? 'green' : 'red'}
        value={Math.min(Math.abs(percentage), 100)}
        aria-label="Change since last month"
      >
        <Progress.Track>
          <Progress.Range />
        </Progress.Track>
      </Progress.Root>
    </>
  );
};

const Metric = ({ title, count, percentage, isGrowth }) => (
  <Panel title={title}>
    <Text fontSize="4xl" fontWeight="bold" lineHeight="1" mb="3">
      {count.toLocaleString()}
    </Text>
    <Change percentage={percentage} isGrowth={isGrowth} />
  </Panel>
);

export const Dashboard = () => {
  const dispatch = useDispatch();
  const { status, data, error } = useSelector(state => state.admin.stats);

  useEffect(() => {
    dispatch(loadStats());
  }, [dispatch]);

  if (status === 'failed') {
    return <LoadError message={error} onRetry={() => dispatch(loadStats())} />;
  }
  if (!data) return <Loader />;

  return (
    <>
      <PageHeading
        title="Dashboard"
        description={`Updated ${new Date(data.updatedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}`}
      />
      <SimpleGrid columns={{ base: 1, sm: 3 }} gap="5" mb="5">
        <Metric
          title="Views"
          count={data.viewsCount}
          percentage={data.viewsPercentage}
          isGrowth={data.viewsProfit}
        />
        <Metric
          title="Users"
          count={data.usersCount}
          percentage={data.usersPercentage}
          isGrowth={data.usersProfit}
        />
        <Metric
          title="Subscriptions"
          count={data.subscriptionCount}
          percentage={data.subscriptionPercentage}
          isGrowth={data.subscriptionProfit}
        />
      </SimpleGrid>
      <Grid
        templateColumns={{ base: 'minmax(0, 1fr)', xl: 'minmax(0, 2fr) 1fr' }}
        gap="5"
      >
        <Panel title="Total views, last 12 months">
          <Box h="72">
            <ViewsChart timeline={data.stats} />
          </Box>
        </Panel>
        <Panel title="Users">
          <Box h="72">
            <SubscribersChart
              subscribed={data.subscriptionCount}
              total={data.usersCount}
            />
          </Box>
        </Panel>
      </Grid>
    </>
  );
};
