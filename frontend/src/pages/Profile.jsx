import {
  Badge,
  Box,
  Button,
  DataList,
  Flex,
  Heading,
  IconButton,
  Image,
  SimpleGrid,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useState } from 'react';
import { RiDeleteBin7Fill, RiPlayList2Fill } from 'react-icons/ri';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router';
import {
  deleteProfile,
  removeFromPlaylist,
  updatePicture,
} from '../api/account.js';
import { mediaUrl } from '../api/client.js';
import { cancelSubscription } from '../api/subscription.js';
import { ConfirmButton } from '../components/ConfirmButton.jsx';
import { FileField } from '../components/fields.jsx';
import { Modal } from '../components/Modal.jsx';
import { Page } from '../components/Page.jsx';
import { StateMessage } from '../components/StateMessage.jsx';
import { UserAvatar } from '../components/UserAvatar.jsx';
import { useAction } from '../hooks/useAction.js';
import { usePreviewUrl } from '../hooks/usePreviewUrl.js';
import { loadSession, logout, selectUser } from '../store/sessionSlice.js';

const ChangePhoto = ({ user }) => {
  const dispatch = useDispatch();
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [submit, isPending] = useAction(updatePicture);
  const preview = usePreviewUrl(file);

  const close = () => {
    setIsOpen(false);
    setFile(null);
  };

  const handleSave = async () => {
    if (!(await submit(file))) return;
    await dispatch(loadSession());
    close();
  };

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setIsOpen(true)}>
        Change photo
      </Button>
      <Modal
        isOpen={isOpen}
        onClose={close}
        title="Change photo"
        footer={
          <>
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={!file} loading={isPending}>
              Save
            </Button>
          </>
        }
      >
        <Stack align="center" gap="5">
          <UserAvatar
            name={user.name}
            src={preview ?? mediaUrl(user.avatar.url)}
            boxSize="32"
          />
          <FileField
            label="New picture"
            accept="image/*"
            hint="Up to 5 MB"
            file={file}
            onChange={setFile}
          />
        </Stack>
      </Modal>
    </>
  );
};

const SubscriptionStatus = ({ user }) => {
  const dispatch = useDispatch();
  const [cancel, isPending] = useAction(cancelSubscription);

  if (user.subscription.status !== 'active') {
    return (
      <Button asChild size="sm" colorPalette="yellow">
        <Link to="/subscribe">Subscribe</Link>
      </Button>
    );
  }

  const handleCancel = async () => {
    if (await cancel()) await dispatch(loadSession());
  };

  return (
    <Flex gap="3" align="center" wrap="wrap">
      <Badge colorPalette="green">Active</Badge>
      <ConfirmButton
        title="Cancel your subscription?"
        question="Your access to the lectures ends right away. You get a full refund only if you paid within the refund window."
        confirmLabel="Cancel subscription"
        onConfirm={handleCancel}
        isPending={isPending}
        size="xs"
        variant="outline"
      >
        Cancel subscription
      </ConfirmButton>
    </Flex>
  );
};

const Detail = ({ label, children }) => (
  <DataList.Item>
    <DataList.ItemLabel>{label}</DataList.ItemLabel>
    <DataList.ItemValue wordBreak="break-word">{children}</DataList.ItemValue>
  </DataList.Item>
);

const PlaylistItem = ({ item }) => {
  const dispatch = useDispatch();
  const [remove, isPending] = useAction(removeFromPlaylist);

  const handleRemove = async () => {
    if (await remove(item.course)) dispatch(loadSession());
  };

  return (
    <Box borderWidth="1px" rounded="lg" overflow="hidden" bg="bg.panel">
      <Image
        src={mediaUrl(item.poster)}
        alt=""
        aspectRatio={16 / 9}
        w="full"
        objectFit="cover"
      />
      <Flex p="3" gap="2" align="center" justify="space-between">
        <Button asChild size="sm" variant="ghost" minW="0" flex="1">
          <Link to={`/course/${item.course}`}>
            <Box as="span" truncate w="full">
              {item.title}
            </Box>
          </Link>
        </Button>
        <IconButton
          size="sm"
          variant="ghost"
          aria-label={`Remove ${item.title} from playlist`}
          loading={isPending}
          onClick={handleRemove}
        >
          <RiDeleteBin7Fill />
        </IconButton>
      </Flex>
    </Box>
  );
};

const Playlist = ({ items }) => (
  <Box as="section" mt="12">
    <Heading as="h2" size="2xl" mb="6">
      Playlist
    </Heading>
    {items.length === 0 ? (
      <StateMessage
        icon={RiPlayList2Fill}
        title="Your playlist is empty"
        action={
          <Button asChild variant="outline">
            <Link to="/courses">Browse courses</Link>
          </Button>
        }
      />
    ) : (
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="5">
        {items.map(item => (
          <PlaylistItem key={item.course} item={item} />
        ))}
      </SimpleGrid>
    )}
  </Box>
);

const DeleteAccount = () => {
  const dispatch = useDispatch();
  const [remove, isPending] = useAction(deleteProfile);

  const handleDelete = async () => {
    if (await remove()) dispatch(logout());
  };

  return (
    <Box as="section" mt="12" pt="6" borderTopWidth="1px">
      <ConfirmButton
        title="Delete your account?"
        question="Your profile and playlist are removed for good."
        confirmLabel="Delete account"
        onConfirm={handleDelete}
        isPending={isPending}
        size="sm"
        variant="ghost"
        colorPalette="red"
      >
        Delete account
      </ConfirmButton>
    </Box>
  );
};

export const Profile = () => {
  const user = useSelector(selectUser);

  return (
    <Page title="Profile">
      <Flex
        direction={{ base: 'column', md: 'row' }}
        align={{ base: 'stretch', md: 'center' }}
        gap={{ base: '6', md: '12' }}
        p={{ base: '5', md: '8' }}
        bg="bg.panel"
        borderWidth="1px"
        rounded="lg"
      >
        <Stack align="center" gap="3">
          <UserAvatar
            name={user.name}
            src={mediaUrl(user.avatar.url)}
            boxSize="32"
            fontSize="4xl"
          />
          <ChangePhoto user={user} />
        </Stack>
        <Stack gap="6" flex="1" minW="0">
          <DataList.Root orientation="horizontal">
            <Detail label="Name">{user.name}</Detail>
            <Detail label="Email">{user.email}</Detail>
            {user.pendingEmail && (
              <Detail label="New email">
                {user.pendingEmail} (waiting for confirmation)
              </Detail>
            )}
            <Detail label="Joined">
              {new Date(user.createdAt).toLocaleDateString(undefined, {
                dateStyle: 'medium',
              })}
            </Detail>
            {user.role === 'user' ? (
              <Detail label="Subscription">
                <SubscriptionStatus user={user} />
              </Detail>
            ) : (
              <Detail label="Role">
                <Text textTransform="capitalize">{user.role}</Text>
              </Detail>
            )}
          </DataList.Root>
          <Flex gap="3" wrap="wrap">
            <Button asChild variant="outline" size="sm">
              <Link to="/updateprofile">Update profile</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/changepassword">Change password</Link>
            </Button>
          </Flex>
        </Stack>
      </Flex>
      <Playlist items={user.playlist} />
      {user.role !== 'admin' && <DeleteAccount />}
    </Page>
  );
};
