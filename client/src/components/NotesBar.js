import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../AuthContext';
import { notesAPI } from '../api/notes';
import NoteModal from './NoteModal';

const NotesBar = () => {
  const { user } = useContext(AuthContext);
  const [friendsNotes, setFriendsNotes] = useState([]);
  const [myNote, setMyNote] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const res = await notesAPI.getFriends();
      setFriendsNotes(res.data.notes || []);
    } catch (err) {
      console.error('Failed to fetch friends notes', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyNote = async () => {
    try {
      const res = await notesAPI.getMy();
      setMyNote(res.data.note || null);
    } catch (err) {
      console.error('Failed to fetch my note', err);
    }
  };

  useEffect(() => {
    fetchNotes();
    fetchMyNote();
    const t = setInterval(() => { fetchNotes(); fetchMyNote(); }, 60 * 1000); // refresh every minute
    return () => clearInterval(t);
  }, []);

  const handleSave = async (text) => {
    if (!text) return;
    try {
      await notesAPI.upsert({ text });
      setModalOpen(false);
      await fetchMyNote();
      fetchNotes();
    } catch (err) {
      console.error('Failed to save note', err);
    }
  };

  return (
    <div className="bg-gray-50 border-b py-2 px-4">
      <div className="max-w-5xl mx-auto flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <div className="relative">
            <img src={user?.profilePicture || '/default-avatar.png'} alt="You" className="w-12 h-12 rounded-full object-cover" />
            <button onClick={() => setModalOpen(true)} className="absolute -right-1 -bottom-1 bg-indigo-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">+</button>
          </div>
        </div>

        <div className="flex-1 flex items-center space-x-3 overflow-x-auto">
          {loading && <div className="text-sm text-gray-500">Loading…</div>}
          {myNote && (
            <div key={myNote._id || 'me'} className="flex-none w-20 text-center">
              <div className="relative inline-block">
                <img src={myNote.user?.profilePicture || user?.profilePicture || '/default-avatar.png'} alt={myNote.user?.username || user?.username} className="w-12 h-12 rounded-full object-cover mx-auto" />
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-white shadow rounded-full px-2 py-1 text-xs max-w-[120px] truncate">
                  {myNote.text}
                </div>
              </div>
              <div className="text-xs text-gray-600 mt-1">You</div>
            </div>
          )}
          {friendsNotes.map((n) => (
            <div key={n._id} className="flex-none w-20 text-center">
              <div className="relative inline-block">
                <img src={n.user?.profilePicture || '/default-avatar.png'} alt={n.user?.username} className="w-12 h-12 rounded-full object-cover mx-auto" />
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-white shadow rounded-full px-2 py-1 text-xs max-w-[120px] truncate">
                  {n.text}
                </div>
              </div>
              <div className="text-xs text-gray-600 mt-1">{n.user?.firstName || n.user?.username}</div>
            </div>
          ))}
        </div>
      </div>

      <NoteModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSave={handleSave} />
    </div>
  );
};

export default NotesBar;
