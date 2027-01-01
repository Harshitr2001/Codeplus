import { Avatar } from '@chakra-ui/react';

export const UserAvatar = ({ name, src, ...props }) => (
  <Avatar.Root colorPalette="brand" {...props}>
    <Avatar.Fallback name={name} fontSize="inherit" />
    {src && <Avatar.Image src={src} alt="" />}
  </Avatar.Root>
);
