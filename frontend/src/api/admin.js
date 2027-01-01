import { client } from './client.js';

export const getStats = () => client.get('/admin/stats');
export const getFaculties = () => client.get('/admin/faculties');
export const addFaculty = values => client.postForm('/addFaculty', values);
export const updateRole = ({ id, role }) =>
  client.put(`/admin/user/${id}`, { role });
export const deleteUser = id => client.delete(`/admin/user/${id}`);
