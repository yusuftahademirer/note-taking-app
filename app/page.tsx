"use client";
import { useState, useEffect } from "react";
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import type { User } from '@supabase/supabase-js'

interface Note {
  id?: string;
  title: string;
  content: string;
  user_id?: string;
  created_at?: string;
  updated_at?: string;
}

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [addNote, setAddNote] = useState(false);
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteNoteIndex, setDeleteNoteIndex] = useState<number | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [noteColors, setNoteColors] = useState<{[key: string]: boolean}>({});
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.push('/login');
      } else {
        setUser(user);
        loadNotes(user.id);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session?.user) {
        router.push('/login');
      } else {
        setUser(session.user);
        loadNotes(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  const loadNotes = async (userId: string) => {
    const { data: notes, error } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading notes:', error);
    } else {
      setNotes(notes || []);
    }
  };

  const handleSave = async () => {
    if (!user || (!noteTitle.trim() && !noteContent.trim())) return;

    const newNote = {
      title: noteTitle.trim() || "Untitled",
      content: noteContent.trim(),
      user_id: user.id,
    };

    const { data, error } = await supabase
      .from('notes')
      .insert([newNote])
      .select();

    if (error) {
      console.error('Error saving note:', error);
      alert('Error saving note. Please try again.');
    } else {
      loadNotes(user.id);
      setNoteTitle("");
      setNoteContent("");
      setAddNote(false);
    }
  };

  const confirmDeleteAll = async () => {
    if (!user) return;

    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('user_id', user.id);

    if (error) {
      console.error('Error deleting all notes:', error);
      alert('Error deleting notes. Please try again.');
    } else {
      setNotes([]);
      setShowDeleteAllConfirm(false);
    }
  };

  const deleteAllNotes = () => {
    setShowDeleteAllConfirm(true);
  };

  const confirmDeleteNote = async () => {
    if (deleteNoteIndex === null || !user) return;

    const noteToDelete = notes[deleteNoteIndex];
    if (!noteToDelete?.id) return;

    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', noteToDelete.id)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error deleting note:', error);
      alert('Error deleting note. Please try again.');
    } else {
      loadNotes(user.id);
      setShowDeleteConfirm(false);
      setDeleteNoteIndex(null);
    }
  };

  const deleteNote = (index: number) => {
    setDeleteNoteIndex(index);
    setShowDeleteConfirm(true);
  };

  const toggleNoteColor = (noteId: string) => {
    setNoteColors(prev => ({
      ...prev,
      [noteId]: !prev[noteId]
    }));
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Error logging out:', error);
    } else {
      router.push('/login');
    }
  };

  const filteredNotes = notes.filter(note => {
    const query = searchQuery.toLowerCase().trim();
    if(!query) return true;
    return (
      note.title.toLowerCase().includes(query) 
      || 
      note.content.toLowerCase().includes(query)
    );
  });

  const escapeHtml = (text: string): string => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

  const highlightText = (text: string, query: string): string => {
    if (!query.trim()) return escapeHtml(text);
    
    const escapedText = escapeHtml(text);
    const escapedQuery = escapeHtml(query);
    
    return escapedText.replace(
      new RegExp(`(${escapedQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'),
      '<mark class="bg-yellow-200 px-1 rounded">$1</mark>'
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <>
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                <span className="text-white font-bold text-sm">N</span>
              </div>
              <span className="text-xl font-semibold text-gray-900">Notes</span>
            </div>

            <div className="flex items-center space-x-4">
              
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-gray-600">
                    {user?.email?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <button 
                  onClick={showLogoutConfirm ? () => setShowLogoutConfirm(false) : () => setShowLogoutConfirm(true)}
                  className="text-gray-500 hover:text-gray-700 text-sm cursor-pointer"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="relative max-w-lg">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400 absolute top-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {searchQuery && (
              <button
              onClick={() => setSearchQuery("")}
              >
                <svg className="h-5 w-5 text-gray-400 absolute right-3 top-5 transform -translate-y-1/2 cursor-pointer hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" onClick={() => setSearchQuery("")}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
            {searchQuery && (
              <p className="text-sm text-gray-500">
                {filteredNotes.length} of {notes.length} notes found
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Notes</h1>
          <div className="flex items-center space-x-4">
          <button 
            onClick={() => setAddNote(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center space-x-2 cursor-pointer"
          >
          <span>+ New Note</span>
          </button>

          {notes.length > 0 && (
            <button 
              onClick={deleteAllNotes}
              className="text-red-600 hover:text-red-700 text-sm font-medium cursor-pointer"
            >
              Delete All
            </button>
          )}
          </div>
        </div>

        {filteredNotes.length === 0 ? (
          <div className="text-center py-16">
            {searchQuery ? (
              <>
                <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No notes found</h3>
                <p className="text-gray-500 mb-6">Try searching with different keywords</p>
                <button 
                  onClick={() => setSearchQuery("")}
                  className="text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
                >
                  Clear search
                </button>
              </>
            ) : (
              <>
                <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No notes yet</h3>
                <p className="text-gray-500 mb-6">Create your first note to get started</p>
                <button 
                  onClick={() => setAddNote(true)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200 cursor-pointer"
                >
                  Create Your First Note
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
            {filteredNotes.map((note, index) => {
              const originalIndex = notes.findIndex(n => n.id === note.id);
              const safeNote = {
                ...note,
                title: escapeHtml(note.title),
                content: escapeHtml(note.content)
              };
              return (
                <div 
                  key={note.id || index} 
                  className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-200 group break-inside-avoid mb-6"
                >
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-semibold text-gray-900 text-lg leading-tight break-all overflow-wrap-anywhere flex-1 mr-3">
                      {searchQuery ? (
                        <span dangerouslySetInnerHTML={{
                          __html: highlightText(safeNote.title, searchQuery)
                        }} />
                      ) : (
                        safeNote.title
                      )}
                    </h3>
                    <button 
                      onClick={() => deleteNote(originalIndex)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-gray-100 rounded-md cursor-pointer flex-shrink-0"
                    >
                      <svg className="w-4 h-4 text-gray-400 hover:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  <div className="text-gray-600 text-sm leading-relaxed mb-4 break-words whitespace-pre-wrap overflow-wrap-anywhere">
                    {searchQuery ? (
                      <span dangerouslySetInnerHTML={{
                        __html: highlightText(safeNote.content, searchQuery)
                      }} />
                    ) : (
                      safeNote.content
                    )}
                  </div>

                  <div className="flex justify-between items-center text-xs text-gray-400 pt-2 border-t border-gray-100">
                    <span>
                      {note.created_at ? new Date(note.created_at).toLocaleDateString('tr-TR', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      }) : 'Recently'}
                    </span>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => toggleNoteColor(note.id || `note-${index}`)}
                        className="w-2 h-2 rounded-full transition-colors duration-200 hover:scale-110 transform cursor-pointer"
                        style={{
                          backgroundColor: noteColors[note.id || `note-${index}`] ? '#01d90cff' : '#ef4444'
                        }}
                      ></button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>

      <div>
        {addNote === true ? (
          <>
            <div 
              className="fixed inset-0 bg-black/70 z-40 transition-opacity duration-300"
              onClick={() => {
                setAddNote(false);
                setNoteTitle("");
                setNoteContent("");
              }}
            ></div>
            
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div 
                className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-6 py-4 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-gray-900">Create New Note</h3>
                    <button 
                      onClick={() => {
                        setAddNote(false);
                        setNoteTitle("");
                        setNoteContent("");
                      }}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                    >
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                    <input 
                      type="text" 
                      className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      placeholder="Enter note title..."
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      maxLength={50}
                    />
                    <div className="flex justify-between items-center mt-1 px-1">
                      <span className="text-xs text-gray-400">Give your note a memorable title</span>
                      <span className={`text-xs ${noteTitle.length === 50 ? 'text-red-500' : 'text-gray-400'}`}>
                        {noteTitle.length}/50
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                    <textarea 
                      className="w-full h-48 p-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                      placeholder="Start writing your note..."
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                    ></textarea>
                  </div>
                </div>

                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end space-x-3">
                  <button 
                    className="px-6 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors duration-200 font-medium cursor-pointer"
                    onClick={() => {
                      setAddNote(false);
                      setNoteTitle("");
                      setNoteContent("");
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    className="px-6 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    onClick={handleSave}
                    disabled={!noteTitle.trim() && !noteContent.trim()}
                  >
                    Save Note
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : null}

      {showDeleteAllConfirm && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
            onClick={() => setShowDeleteAllConfirm(false)}
          ></div>
          
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div 
              className="bg-white rounded-lg shadow-xl w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <h3 className="text-xl font-bold text-center mb-4 text-red-600">Delete All Notes</h3>
                <p className="text-gray-700 text-center mb-6">
                  Are you sure you want to delete all notes? This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <button 
                    className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors duration-300 font-medium cursor-pointer"
                    onClick={() => setShowDeleteAllConfirm(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    className="flex-1 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors duration-300 font-medium cursor-pointer"
                    onClick={confirmDeleteAll}
                  >
                    Delete All
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {showDeleteConfirm && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
            onClick={() => {
              setShowDeleteConfirm(false);
              setDeleteNoteIndex(null);
            }}
          ></div>
          
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div 
              className="bg-white rounded-lg shadow-xl w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <h3 className="text-xl font-bold text-center mb-4 text-red-600">Delete Note</h3>
                <p className="text-gray-700 text-center mb-6">
                  Are you sure you want to delete this note? This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <button 
                    className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors duration-300 font-medium cursor-pointer"
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeleteNoteIndex(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    className="flex-1 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors duration-300 font-medium cursor-pointer"
                    onClick={confirmDeleteNote}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {showLogoutConfirm && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
            onClick={() => setShowLogoutConfirm(false)}
          ></div>
          
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div 
              className="bg-white rounded-lg shadow-xl w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <h3 className="text-xl font-bold text-center mb-4 text-red-600">Logout</h3>
                <p className="text-gray-700 text-center mb-6">
                  Are you sure you want to logout?
                </p>
                <div className="flex gap-3">
                  <button 
                    className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors duration-300 font-medium cursor-pointer"
                    onClick={() => setShowLogoutConfirm(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    className="flex-1 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors duration-300 font-medium cursor-pointer"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}


      <footer className="flex justify-center p-8">
        <h4 className="text-sm text-gray-400">Note Taking App</h4>
      </footer>
    </div>
    </>
  );
}
