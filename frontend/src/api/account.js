import { client } from './client.js';

export const getProfile = () => client.get('/me');
export const deleteProfile = () => client.delete('/me');
export const login = values => client.post('/login', values);
export const register = values => client.postForm('/register', values);
export const verifyEmail = token => client.post('/verifyEmail', { token });
export const requestPasswordReset = email =>
  client.post('/forgetpassword', { email });
export const resetPassword = ({ token, password }) =>
  client.put(`/resetpassword/${encodeURIComponent(token)}`, { password });
export const updateProfile = values => client.put('/updateprofile', values);
export const updatePicture = file =>
  client.putForm('/updateprofilepicture', { file });
export const changePassword = values => client.put('/changepassword', values);
export const addToPlaylist = id => client.post('/addtoplaylist', { id });
export const removeFromPlaylist = id =>
  client.delete('/removefromplaylist', { params: { id } });
export const requestCourse = values => client.post('/courserequest', values);
