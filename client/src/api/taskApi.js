import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/notes',
  withCredentials: true
});

export const getNotes = async (search = '') =>
  await API.get(`?search=${search}`);

export const getNote = async (id) =>
  await API.get(`/${id}`);

export const createNote = async (note) =>
  await API.post('/', note);

export const updateNote = async (id, note) =>
  await API.put(`/${id}`, note);

export const deleteNote = async (id) =>
  await API.delete(`/${id}`);
