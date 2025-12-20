import { addDoc, arrayUnion, collection, doc, getDocs, orderBy, query, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../utils/firebase';

const Sessions = () => {
  const { currentUser, userProfile } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillFocus, setSkillFocus] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [maxParticipants, setMaxParticipants] = useState(50);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      setError(null);
      const q = query(collection(db, 'sessions'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      
      const sessionsList = snapshot.docs.map(docSnapshot => {
        const data = docSnapshot.data();
        
        console.log('Raw session ', data); // DEBUG
        
        // Convert ALL fields to safe primitives
        const safeSession = {
          id: docSnapshot.id,
          title: String(data.title || 'Untitled Session'),
          description: String(data.description || ''),
          skillFocus: String(data.skillFocus || 'General'),
          hostId: String(data.hostId || ''),
          hostName: String(data.hostName || 'Unknown'),
          time: String(data.time || 'TBD'),
          maxParticipants: Number(data.maxParticipants || 50),
          registeredUsers: Array.isArray(data.registeredUsers) ? data.registeredUsers : [],
          status: String(data.status || 'upcoming')
        };
        
        // Handle date conversion safely
        if (data.date) {
          try {
            const dateObj = data.date.toDate ? data.date.toDate() : new Date(data.date);
            safeSession.dateFormatted = dateObj.toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'short', 
              day: 'numeric' 
            });
          } catch (err) {
            console.error('Date conversion error:', err);
            safeSession.dateFormatted = 'Date not set';
          }
        } else {
          safeSession.dateFormatted = 'Date not set';
        }
        
        console.log('Safe session object:', safeSession); // DEBUG
        
        return safeSession;
      });
      
      console.log('Final sessions list:', sessionsList); // DEBUG
      setSessions(sessionsList);
    } catch (err) {
      console.error('Error fetching sessions:', err);
      setError('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();

    try {
      await addDoc(collection(db, 'sessions'), {
        title,
        description,
        skillFocus,
        hostId: currentUser.uid,
        hostName: userProfile.name,
        date: new Date(date),
        time,
        maxParticipants: parseInt(maxParticipants),
        registeredUsers: [currentUser.uid],
        status: 'upcoming',
        createdAt: new Date()
      });

      setTitle('');
      setDescription('');
      setSkillFocus('');
      setDate('');
      setTime('');
      setMaxParticipants(50);
      setShowForm(false);
      alert('Session created successfully!');
      fetchSessions();
    } catch (err) {
      console.error('Error creating session:', err);
      alert('Failed to create session');
    }
  };

  const handleRegister = async (sessionId, currentRegistered) => {
    if (currentRegistered.includes(currentUser.uid)) {
      alert('You are already registered for this session');
      return;
    }

    try {
      await updateDoc(doc(db, 'sessions', sessionId), {
        registeredUsers: arrayUnion(currentUser.uid)
      });
      alert('Successfully registered for the session!');
      fetchSessions();
    } catch (err) {
      console.error('Error registering:', err);
      alert('Failed to register');
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-purple-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Section */}
          <div className="mb-12">
            <div className="sessions-hero bg-gradient-to-br from-blue-600 via-blue-500 to-blue-600 dark:from-blue-700 dark:via-blue-700 dark:to-blue-800 rounded-3xl p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden">
              {/* Abstract decorative shapes */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-5 rounded-full -mr-48 -mt-48 blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-72 h-72 bg-white opacity-5 rounded-full -ml-36 -mb-36 blur-3xl"></div>
              
              <div className="relative z-10">
                <h1 className="text-4xl sm:text-5xl font-bold mb-2 tracking-tight">🎓 Training Sessions</h1>
                <p className="text-blue-100 text-lg mb-8">Join bootcamps and skill workshops with our community</p>
                
                {/* Quick Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                  <div className="bg-white bg-opacity-15 backdrop-blur-lg rounded-2xl p-6 border border-white border-opacity-20 hover:bg-opacity-20 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium mb-2">Active Sessions</p>
                        <p className="text-4xl font-bold text-white">{sessions.length}</p>
                      </div>
                      <div className="text-4xl">📚</div>
                    </div>
                  </div>

                  <div className="bg-white bg-opacity-15 backdrop-blur-lg rounded-2xl p-6 border border-white border-opacity-20 hover:bg-opacity-20 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium mb-2">Total Registered</p>
                        <p className="text-4xl font-bold text-white">{sessions.reduce((sum, session) => sum + (session.registeredUsers?.length || 0), 0)}</p>
                      </div>
                      <div className="text-4xl">👥</div>
                    </div>
                  </div>

                  <div className="bg-white bg-opacity-15 backdrop-blur-lg rounded-2xl p-6 border border-white border-opacity-20 hover:bg-opacity-20 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium mb-2">Your Sessions</p>
                        <p className="text-4xl font-bold text-white">{sessions.filter(s => s.hostId === currentUser.uid).length}</p>
                      </div>
                      <div className="text-4xl">🎤</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Host Session Button */}
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Available Sessions</h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Explore and register for upcoming training sessions</p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300 flex items-center gap-2 whitespace-nowrap"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              {showForm ? 'Cancel' : 'Host Session'}
            </button>
          </div>

        {/* Create Session Form */}
        {showForm && (
          <form onSubmit={handleCreateSession} className="mb-8 bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-700 p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">🎯 Create New Session</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Session Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              />
              <textarea
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              />
              <input
                type="text"
                placeholder="Skill Focus (e.g., Python, React)"
                value={skillFocus}
                onChange={(e) => setSkillFocus(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              />
              <div className="grid md:grid-cols-3 gap-4">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                />
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                />
                <input
                  type="number"
                  placeholder="Max Participants"
                  value={maxParticipants}
                  onChange={(e) => setMaxParticipants(e.target.value)}
                  min="1"
                  max="500"
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                />
              </div>
              <button
                type="submit"
                className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all duration-300"
              >
                Create Session
              </button>
            </div>
          </form>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12 bg-red-50 dark:bg-red-900 rounded-2xl border border-red-200 dark:border-red-700 mb-8">
            <svg className="w-16 h-16 mx-auto text-red-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-700 dark:text-red-200 font-medium">{error}</p>
            <button 
              onClick={fetchSessions}
              className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && !error && (
          <div className="text-center py-16">
            <div className="inline-block w-12 h-12 border-4 border-purple-200 dark:border-purple-700 border-t-purple-600 dark:border-t-purple-400 rounded-full animate-spin mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400 font-medium">Loading sessions...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && sessions.length === 0 && (
          <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm">
            <svg className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <p className="text-gray-600 dark:text-gray-300 font-medium mb-2">No sessions available yet</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Be the first to host a training session!</p>
          </div>
        )}

        {/* Sessions Grid */}
        {!loading && !error && sessions.length > 0 && (
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {sessions.map((session) => {
              // Extra safety check
              if (!session || typeof session !== 'object') {
                console.error('Invalid session object:', session);
                return null;
              }

              const registeredCount = session.registeredUsers?.length || 0;
              const isFull = registeredCount >= session.maxParticipants;
              const isRegistered = session.registeredUsers?.includes(currentUser.uid) || false;

              return (
                <div key={session.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 p-6 shadow-sm hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-300">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{session.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Hosted by <span className="font-medium">{session.hostName}</span></p>
                    </div>
                    <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 text-xs font-semibold rounded-full border border-blue-200 dark:border-blue-700 whitespace-nowrap">
                      {session.skillFocus}
                    </span>
                  </div>

                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-4 line-clamp-2">{session.description}</p>

                  <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{session.dateFormatted}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>{session.time}</span>
                    </div>
                  </div>

                  <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                        {registeredCount} / {session.maxParticipants} registered
                      </span>
                      <span className="text-xs text-gray-600 dark:text-gray-400">
                        {Math.round((registeredCount / session.maxParticipants) * 100)}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all"
                        style={{ width: `${Math.min((registeredCount / session.maxParticipants) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRegister(session.id, session.registeredUsers)}
                    disabled={isRegistered || isFull}
                    className={`w-full px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                      isRegistered
                        ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200 border border-green-300 dark:border-green-700 cursor-default'
                        : isFull
                        ? 'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:shadow-lg'
                    }`}
                  >
                    {isRegistered ? '✓ Registered' : isFull ? 'Session Full' : 'Register Now'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
        </div>
      </div>
    </Layout>
  );
};

export default Sessions;