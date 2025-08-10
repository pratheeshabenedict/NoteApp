import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const { user, logout, getAuthHeaders } = useAuth();
     const auth = useAuth(); 

    console.log("Auth from context in Dashboard:", auth); 
    const [notes, setNotes] = useState([]);
    const [newNote, setNewNote] = useState({ title: '', content: '', tags: '', isPinned: false });
    const [editingNote, setEditingNote] = useState(null);

    const fetchNotes = async () => {
        try {
            const res = await fetch('http://localhost:5000/notes', {
                headers: {
                    ...getAuthHeaders(),
                },
            });
            const data = await res.json();
            console.log("Fetched notes:", data);
            setNotes(data.data); 
        } catch (err) {
            console.error('Error fetching notes:', err);
        }
    };

    useEffect(() => {
        if (user) fetchNotes();
    }, [user]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setNewNote({
            ...newNote,
            [name]: type === 'checkbox' ? checked : value,
        });
    };

    const handleCreateNote = async () => {
        try {
            const res = await fetch('http://localhost:5000/notes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeaders(),
                },
                body: JSON.stringify({
                    ...newNote,
                    tags: newNote.tags.split(',').map(tag => tag.trim()),
                }),
            });

            if (!res.ok) throw new Error('Failed to create note');
            await fetchNotes();
            setNewNote({ title: '', content: '', tags: '', isPinned: false });
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteNote = async (id) => {
        try {
            await fetch(`http://localhost:5000/notes/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders(),
            });
            await fetchNotes();
        } catch (err) {
            console.error(err);
        }
    };

    const handleEditNote = (note) => {
        setEditingNote({ ...note, tags: note.tags.join(', ') });
    };

    const handleUpdateNote = async () => {
        try {
            await fetch(`http://localhost:5000/notes/${editingNote._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeaders(),
                },
                body: JSON.stringify({
                    ...editingNote,
                    tags: editingNote.tags.split(',').map(tag => tag.trim()),
                }),
            });
            setEditingNote(null);
            await fetchNotes();
        } catch (err) {
            console.error(err);
        }
    };

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) logout();
    };

    return (
        <div className="min-h-screen bg-gray-100 text-gray-800">
            <header className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
                        <div className="flex items-center gap-4">
                            {user?.avatar && (
                                <img
                                    src={user.avatar}
                                    alt="User Avatar"
                                    className="w-10 h-10 rounded-full border-2 border-gray-300"
                                />
                            )}
                            <div className="text-right">
                                <p className="font-medium text-gray-900">{user?.name}</p>
                                <p className="text-sm text-gray-500">{user?.email}</p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="bg-white-200  px-4 py-2 bg-yellow-300 rounded-lg hover:bg-green-300 transition-colors font-medium "
                            >
                                ❌
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto py-6 px-4">
                
                <div className="bg-white p-6 rounded-lg shadow mb-6">
                    <h2 className="text-xl font-bold mb-4">{editingNote ? 'Edit Note' : 'Create New Note'}</h2>
                    <input
                        type="text"
                        name="title"
                        placeholder="Title"
                        value={editingNote ? editingNote.title : newNote.title}
                        onChange={(e) =>
                            editingNote ? setEditingNote({ ...editingNote, title: e.target.value }) : handleInputChange(e)
                        }
                        className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
                    />
                    <textarea
                        name="content"
                        placeholder="Content"
                        value={editingNote ? editingNote.content : newNote.content}
                        onChange={(e) =>
                            editingNote ? setEditingNote({ ...editingNote, content: e.target.value }) : handleInputChange(e)
                        }
                        className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
                    ></textarea>
                    <input
                        type="text"
                        name="tags"
                        placeholder="Tags (comma separated)"
                        value={editingNote ? editingNote.tags : newNote.tags}
                        onChange={(e) =>
                            editingNote ? setEditingNote({ ...editingNote, tags: e.target.value }) : handleInputChange(e)
                        }
                        className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
                    />
                    <label className="flex items-center mb-2">
                        <input
                            type="checkbox"
                            name="isPinned"
                            checked={editingNote ? editingNote.isPinned : newNote.isPinned}
                            onChange={(e) =>
                                editingNote
                                    ? setEditingNote({ ...editingNote, isPinned: e.target.checked })
                                    : handleInputChange(e)
                            }
                            className="mr-2"
                        />
                        Pin this note
                    </label>
                    <button
                        onClick={editingNote ? handleUpdateNote : handleCreateNote}
                        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                    >
                        {editingNote ? 'Update Note' : 'Create Note'}
                    </button>
                    {editingNote && (
                        <button
                            onClick={() => setEditingNote(null)}
                            className="ml-4 text-gray-600 underline"
                        >
                            Cancel
                        </button>
                    )}
                </div>

                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Array.isArray(notes) && notes.map((note) => (
                        <div key={note._id} className="bg-white p-4 rounded-lg shadow border border-gray-200">
                            <div className="flex justify-between items-start">
                                <h3 className="text-lg font-bold">{note.title}</h3>
                                {note.isPinned && <span className="text-yellow-500 font-bold">📌</span>}
                            </div>
                            <p className="mt-2 text-sm text-gray-700">{note.content}</p>
                            {note.tags.length > 0 && (
                                <div className="mt-2 text-xs text-gray-500">
                                    Tags: {note.tags.join(', ')}
                                </div>
                            )}
                            <div className="flex justify-end mt-4 gap-2">
                                <button
                                    onClick={() => handleEditNote(note)}
                                    className="text-blue-500 hover:underline"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDeleteNote(note._id)}
                                    className="text-red-500 hover:underline"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
