import API from '../api';

export const notesAPI = {
  upsert: (data) => API.post('/notes', data),
  getFriends: () => API.get('/notes/friends'),
  getMy: () => API.get('/notes/me'),
  getByUser: (id) => API.get(`/notes/user/${id}`)
};
export const notesAdminAPI = {
  deleteMy: () => API.delete('/notes')
};

export default notesAPI;
