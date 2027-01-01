import { client } from './client.js';

export const getCourses = params => client.get('/courses', { params });
export const getManagedCourses = () => client.get('/getAdminCourses');
export const getLectures = id => client.get(`/course/${id}`);
export const createCourse = values => client.postForm('/createcourse', values);
export const deleteCourse = id => client.delete(`/course/${id}`);
export const addLecture = ({ courseId, ...values }) =>
  client.postForm(`/course/${courseId}`, values);
export const deleteLecture = params => client.delete('/lecture', { params });
