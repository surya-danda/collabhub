import { addDoc, collection, getDocs } from 'firebase/firestore';
import { useEffect, useState, useCallback } from 'react';
import Layout from '../components/Layout';
import UserDetailModal from '../components/UserDetailModal';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../utils/firebase';
import { calculateCollaborationScore } from '../utils/scoring';
import './Discover.css';

const Discover = () => {
  const { currentUser, userProfile } = useAuth();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedScore, setSelectedScore] = useState(null);
  const [searchSkill, setSearchSkill] = useState('');
  const [filterCampus, setFilterCampus] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [suggestedSkills, setSuggestedSkills] = useState([]);
  const [allSkills, setAllSkills] = useState([]);

  const fetchUsers = useCallback(async () => {
    // Skip if userProfile is not loaded yet
    if (!userProfile) {
      setUsers([]);
      setFilteredUsers([]);
      return;
    }

    const snapshot = await getDocs(collection(db, 'users'));
    const usersList = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(user => user.uid !== currentUser.uid);

    // Collect all unique skills from users
    const skillsSet = new Set();
    usersList.forEach(user => {
      if (user.skills && Array.isArray(user.skills)) {
        user.skills.forEach(skill => skillsSet.add(skill.toLowerCase()));
      }
    });
    setAllSkills(Array.from(skillsSet).sort());

    const usersWithScores = usersList.map(user => {
      const score = calculateCollaborationScore(userProfile, user, searchSkill);
      return { ...user, score: score.total, scoreBreakdown: score.breakdown };
    });

    usersWithScores.sort((a, b) => b.score - a.score);
    setUsers(usersWithScores);
    setFilteredUsers(usersWithScores);

    // Generate suggestions for current search
    generateSuggestions(searchSkill, Array.from(skillsSet));
  }, [userProfile, currentUser, searchSkill]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    generateSuggestions(searchSkill, allSkills);
  }, [searchSkill, allSkills]);

  const generateSuggestions = (searchTerm, availableSkills) => {
    if (!searchTerm.trim()) {
      setSuggestedSkills([]);
      return;
    }

    const lowerSearchTerm = searchTerm.toLowerCase();
    
    // Find skills that contain the search term
    const relevant = availableSkills.filter(skill =>
      skill.includes(lowerSearchTerm)
    ).slice(0, 5); // Limit to 5 suggestions

    setSuggestedSkills(relevant);
  };

  const handleSkillSuggestion = (skill) => {
    setSearchSkill(skill);
  };

  useEffect(() => {
    let filtered = [...users];

    // Filter by searched skill
    if (searchSkill.trim()) {
      const lowerSearchSkill = searchSkill.toLowerCase();
      filtered = filtered.filter(user => {
        const userSkills = user.skills || [];
        return userSkills.some(skill => 
          skill.toLowerCase().includes(lowerSearchSkill)
        );
      });
    }

    // Filter by campus
    if (filterCampus) {
      filtered = filtered.filter(user =>
        user.campus?.toLowerCase().includes(filterCampus.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  }, [filterCampus, users, searchSkill]);

  const handleUserClick = (user) => {
    setSelectedUser(user);
    setSelectedScore({
      total: user.score,
      breakdown: user.scoreBreakdown
    });
  };

  const handleStartCollaboration = () => {
    setShowTaskForm(true);
  };

  const handleCreateTask = async () => {
    if (!taskTitle || !taskDescription) return;

    await addDoc(collection(db, 'tasks'), {
      title: taskTitle,
      description: taskDescription,
      requiredSkills: requiredSkills.split(',').map(s => s.trim()).filter(s => s),
      creatorId: currentUser.uid,
      collaboratorId: selectedUser.uid,
      status: 'open',
      createdAt: new Date(),
      updatedAt: new Date()
    });

    setSelectedUser(null);
    setShowTaskForm(false);
    setTaskTitle('');
    setTaskDescription('');
    setRequiredSkills('');
    alert('Collaboration started!');
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-blue-100 via-blue-50 to-indigo-100 dark:from-blue-900 dark:via-blue-800 dark:to-indigo-900 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Section */}
          <div className="discover-hero bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 dark:from-blue-800 dark:via-blue-700 dark:to-indigo-800 rounded-3xl p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden mb-12">
            {/* Abstract decorative shapes */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-5 rounded-full -mr-48 -mt-48 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-72 h-72 bg-white opacity-5 rounded-full -ml-36 -mb-36 blur-3xl"></div>
            
            <div className="relative z-10">
              <h1 className="text-4xl sm:text-5xl font-bold mb-2 tracking-tight">🌍 Discover Collaborators</h1>
              <p className="text-blue-100 text-lg">Find amazing team members and build incredible projects together</p>
            </div>
          </div>

          {/* Search and Filter Section */}
          <div className="mb-10 bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-slate-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">🔍 Search & Filter</h2>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder="Search by skill or requirement..."
                  value={searchSkill}
                  onChange={(e) => setSearchSkill(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
                {/* Suggestions Dropdown */}
                {suggestedSkills.length > 0 && searchSkill && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-10">
                    <div className="p-2">
                      <p className="text-xs text-gray-600 dark:text-gray-400 px-2 py-1 font-semibold mb-1">💡 Suggested Skills</p>
                      {suggestedSkills.map((skill, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSkillSuggestion(skill)}
                          className="w-full text-left px-3 py-2 text-sm text-gray-900 dark:text-gray-100 hover:bg-blue-100 dark:hover:bg-blue-900 rounded transition-colors"
                        >
                          {skill}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <input
                type="text"
                placeholder="Filter by campus..."
                value={filterCampus}
                onChange={(e) => setFilterCampus(e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>
          </div>

          {/* Users Grid */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">👥 Available Collaborators</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredUsers.map((user) => (
                <div 
                  key={user.id}
                  onClick={() => handleUserClick(user)}
                  className="discover-user-card bg-white dark:bg-slate-800 rounded-2xl shadow-lg hover:shadow-2xl border border-gray-200 dark:border-slate-700 p-6 cursor-pointer transition-all duration-300 transform hover:scale-105 hover:-translate-y-1"
                >
                  {/* User Avatar */}
                  <div className="flex justify-center mb-6">
                    <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                  </div>

                  {/* User Info */}
                  <div className="text-center mb-4">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">{user.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{user.campus}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{user.city}</p>
                  </div>

                  {/* Rating Badge */}
                  <div className="bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900 dark:to-orange-900 rounded-xl p-3 mb-4 text-center">
                    <p className="text-yellow-800 dark:text-yellow-200 font-semibold">⭐ {user.rating?.toFixed(1) || 'N/A'}/5.0</p>
                  </div>

                  {/* Collaboration Score */}
                  <div className="bg-blue-50 dark:bg-blue-900 rounded-xl p-3 mb-4 text-center">
                    <p className="text-blue-900 dark:text-blue-200 font-semibold text-sm">Match Score: <span className="text-lg text-blue-600 dark:text-blue-400">{user.score.toFixed(0)}%</span></p>
                  </div>

                  {/* Skills */}
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {user.skills?.slice(0, 3).map((skill, idx) => (
                        <span key={idx} className="inline-block px-3 py-1 bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-blue-200 rounded-full text-xs font-medium">
                          {skill}
                        </span>
                      ))}
                      {user.skills?.length > 3 && (
                        <span className="inline-block px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs font-medium">
                          +{user.skills.length - 3}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Availability */}
                  <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900 rounded-xl">
                    <span className="text-sm font-medium text-green-700 dark:text-green-200">Availability</span>
                    <span className="text-lg font-bold text-green-600 dark:text-green-400">{user.availability || 0}/5</span>
                  </div>

                  {/* View Button */}
                  <button className="w-full mt-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg">
                    View Profile
                  </button>
                </div>
              ))}
            </div>

            {filteredUsers.length === 0 && (
              <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm">
                <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.172l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                <p className="text-gray-700 dark:text-gray-300 font-semibold mb-2">No collaborators found</p>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                  {searchSkill && filterCampus
                    ? `No one has the skill "${searchSkill}" in ${filterCampus}`
                    : searchSkill
                    ? `No one currently has the skill "${searchSkill}". Try a different skill!`
                    : filterCampus
                    ? `No collaborators found in ${filterCampus}. Try a different campus!`
                    : 'No collaborators available. Try adjusting your filters.'}
                </p>
                <button
                  onClick={() => {
                    setSearchSkill('');
                    setFilterCampus('');
                  }}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>

        {selectedUser && !showTaskForm && (
          <UserDetailModal
            user={selectedUser}
            score={selectedScore}
            onClose={() => setSelectedUser(null)}
            onStartCollaboration={handleStartCollaboration}
          />
        )}

        {showTaskForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-blue-900 rounded-2xl p-8 max-w-md w-full shadow-2xl border border-blue-200 dark:border-blue-700">
              <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">🎯 Create New Task</h2>
              <input
                type="text"
                placeholder="Task Title"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full px-4 py-3 mb-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <textarea
                placeholder="Task Description"
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 mb-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Required Skills (comma-separated)"
                value={requiredSkills}
                onChange={(e) => setRequiredSkills(e.target.value)}
                className="w-full px-4 py-3 mb-6 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex gap-3">
                <button
                  onClick={handleCreateTask}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 font-medium transition-all shadow-lg hover:shadow-xl"
                >
                  Create Task
                </button>
                <button
                  onClick={() => setShowTaskForm(false)}
                  className="flex-1 px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-700 font-medium transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </Layout>
  );
};

export default Discover;
