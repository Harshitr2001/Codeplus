import { Badge, Box, Button, Flex, Table, Text } from '@chakra-ui/react';
import { useEffect } from 'react';
import { RiDeleteBin7Fill, RiUser3Fill } from 'react-icons/ri';
import { useDispatch, useSelector } from 'react-redux';
import { deleteUser, updateRole } from '../../api/admin.js';
import { mediaUrl } from '../../api/client.js';
import { ConfirmButton } from '../../components/ConfirmButton.jsx';
import { Loader } from '../../components/Loader.jsx';
import { PageHeading } from '../../components/Page.jsx';
import { LoadError, StateMessage } from '../../components/StateMessage.jsx';
import { UserAvatar } from '../../components/UserAvatar.jsx';
import { useAction } from '../../hooks/useAction.js';
import { loadFaculties } from '../../store/adminSlice.js';

const FacultyRow = ({ user }) => {
  const dispatch = useDispatch();
  const [changeRole, isChanging] = useAction(updateRole);
  const [remove, isRemoving] = useAction(deleteUser);

  const isFaculty = user.role === 'faculty';
  const refresh = () => dispatch(loadFaculties());

  const handleRoleChange = async () => {
    const role = isFaculty ? 'user' : 'faculty';
    if (await changeRole({ id: user._id, role })) await refresh();
  };

  const handleDelete = async () => {
    if (await remove(user._id)) await refresh();
  };

  return (
    <Table.Row bg="transparent">
      <Table.Cell>
        <Flex align="center" gap="3" minW="56">
          <UserAvatar
            name={user.name}
            src={mediaUrl(user.avatar.url)}
            size="sm"
          />
          <Box>
            <Text fontWeight="medium">{user.name}</Text>
            <Text color="fg.muted" fontSize="sm">
              {user.email}
            </Text>
          </Box>
        </Flex>
      </Table.Cell>
      <Table.Cell>{user.department || 'Not given'}</Table.Cell>
      <Table.Cell>
        {isFaculty ? (
          <Badge colorPalette="green">Faculty</Badge>
        ) : (
          <Badge colorPalette="yellow">Waiting</Badge>
        )}
      </Table.Cell>
      <Table.Cell>
        {user.subscription.status === 'active' ? 'Active' : 'Not active'}
      </Table.Cell>
      <Table.Cell>
        <Flex gap="1" justify="flex-end">
          <Button
            size="sm"
            variant={isFaculty ? 'outline' : 'solid'}
            loading={isChanging}
            onClick={handleRoleChange}
          >
            {isFaculty ? 'Make student' : 'Accept'}
          </Button>
          <ConfirmButton
            title={`Delete ${user.name}?`}
            question="The account is removed for good."
            confirmLabel="Delete user"
            onConfirm={handleDelete}
            isPending={isRemoving}
            size="sm"
            variant="ghost"
            px="2"
            aria-label={`Delete ${user.name}`}
          >
            <RiDeleteBin7Fill />
          </ConfirmButton>
        </Flex>
      </Table.Cell>
    </Table.Row>
  );
};

const FacultyTable = ({ users }) => (
  <Table.ScrollArea borderWidth="1px" rounded="lg" bg="bg.panel">
    <Table.Root>
      <Table.Header>
        <Table.Row bg="bg.muted">
          <Table.ColumnHeader>User</Table.ColumnHeader>
          <Table.ColumnHeader>Department</Table.ColumnHeader>
          <Table.ColumnHeader>Status</Table.ColumnHeader>
          <Table.ColumnHeader>Subscription</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="end">Actions</Table.ColumnHeader>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {users.map(user => (
          <FacultyRow key={user._id} user={user} />
        ))}
      </Table.Body>
    </Table.Root>
  </Table.ScrollArea>
);

export const Faculties = () => {
  const dispatch = useDispatch();
  const { status, data, error } = useSelector(state => state.admin.faculties);

  useEffect(() => {
    dispatch(loadFaculties());
  }, [dispatch]);

  if (status === 'failed') {
    return (
      <LoadError message={error} onRetry={() => dispatch(loadFaculties())} />
    );
  }
  if (!data) return <Loader />;

  return (
    <>
      <PageHeading
        title="Faculty requests"
        description="Accept people who asked to teach, and manage current faculty."
      />
      {data.length === 0 ? (
        <StateMessage icon={RiUser3Fill} title="No requests yet" />
      ) : (
        <FacultyTable users={data} />
      )}
    </>
  );
};
