import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, doc, getDoc, or, addDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import TaskCard from '../components/TaskCard';
import UserDetailModal from '../components/UserDetailModal';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { currentUser, userProfile } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserData, setSelectedUserData] = useState(null);

  useEffect(() => {
    const fetchTasks = async () => {
      const q = query(
        collection(db, 'tasks'),
        or(
          where('creatorId', '==', currentUser.uid),
          where('collaboratorId', '==', currentUser.uid)
        )
      );
      const snapshot = await getDocs(q);
      const tasksList = await Promise.all(
        snapshot.docs.map(async (taskDoc) => {
          const taskData = taskDoc.data();
          const otherUserId = taskData.creatorId === currentUser.uid 
            ? taskData.collaboratorId 
            : taskData.creatorId;
          const userDoc = await getDoc(doc(db, 'users', otherUserId));
          return {
            id: taskDoc.id,
            ...taskData,
            collaboratorId: otherUserId,
            collaboratorName: userDoc.exists() ? userDoc.data().name : 'Unknown',
            collaboratorData: userDoc.exists() ? userDoc.data() : null
          };
        })
      );
      setTasks(tasksList);
      setLoading(false);
    };

    fetchTasks();
  }, [currentUser]);

  const handleViewCollaborator = async (collaboratorId, collaboratorData) => {
    if (collaboratorData) {
      setSelectedUserData(collaboratorData);
      setSelectedUser(collaboratorId);
    } else {
      // Fetch user data if not available
      const userDoc = await getDoc(doc(db, 'users', collaboratorId));
      if (userDoc.exists()) {
        setSelectedUserData(userDoc.data());
        setSelectedUser(collaboratorId);
      }
    }
  };

  const handleStartCollaboration = async () => {
    // Find the task associated with this user
    const taskWithCollaborator = tasks.find(task => task.collaboratorId === selectedUser);
    
    if (taskWithCollaborator) {
      // Navigate to the existing task's chat
      navigate(`/task/${taskWithCollaborator.id}`);
    } else {
      // Create a new task/collaboration
      try {
        const newTask = await addDoc(collection(db, 'tasks'), {
          title: `Collaboration with ${selectedUserData?.name}`,
          description: 'Start your collaboration by messaging here',
          requiredSkills: selectedUserData?.skills || [],
          creatorId: currentUser.uid,
          collaboratorId: selectedUser,
          status: 'open',
          createdAt: new Date(),
          updatedAt: new Date()
        });
        
        // Navigate to the new task's chat
        navigate(`/task/${newTask.id}`);
      } catch (error) {
        console.error('Error creating collaboration:', error);
      }
    }
    
    setSelectedUser(null);
    setSelectedUserData(null);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-blue-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Welcome Section */}
          <div className="mb-12">
            <div className="welcome-hero bg-gradient-to-br from-blue-600 via-blue-500 to-purple-600 dark:from-blue-700 dark:via-purple-700 dark:to-purple-800 rounded-3xl p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden">
              {/* Abstract decorative shapes */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-5 rounded-full -mr-48 -mt-48 blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-72 h-72 bg-white opacity-5 rounded-full -ml-36 -mb-36 blur-3xl"></div>
              
              <div className="relative z-10">
                <h1 className="text-4xl sm:text-5xl font-bold mb-2 tracking-tight">Welcome back, <span className="text-blue-100">{userProfile?.name}!</span></h1>
                <p className="text-blue-100 text-lg mb-8">{userProfile?.campus} • {userProfile?.city}</p>
                
                {/* Metric Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                  {/* Rating Card */}
                  <div className="bg-white bg-opacity-15 backdrop-blur-lg rounded-2xl p-6 border border-white border-opacity-20 hover:bg-opacity-20 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium mb-2">Your Rating</p>
                        <p className="text-4xl font-bold text-white">{userProfile?.rating?.toFixed(1) || '0'}</p>
                        <p className="text-blue-100 text-xs mt-1">/5.0</p>
                      </div>
                      <div className="text-4xl group-hover:scale-110 transition-transform duration-300">⭐</div>
                    </div>
                  </div>

                  {/* Projects Card */}
                  <div className="bg-white bg-opacity-15 backdrop-blur-lg rounded-2xl p-6 border border-white border-opacity-20 hover:bg-opacity-20 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium mb-2">Projects Done</p>
                        <p className="text-4xl font-bold text-white">{userProfile?.completedProjects || 0}</p>
                        <p className="text-blue-100 text-xs mt-1">completed</p>
                      </div>
                      <div className="text-4xl group-hover:scale-110 transition-transform duration-300">✅</div>
                    </div>
                  </div>

                  {/* Availability Card */}
                  <div className="bg-white bg-opacity-15 backdrop-blur-lg rounded-2xl p-6 border border-white border-opacity-20 hover:bg-opacity-20 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm font-medium mb-2">Availability</p>
                        <p className="text-4xl font-bold text-white">{userProfile?.availability || 0}</p>
                        <p className="text-blue-100 text-xs mt-1">/5</p>
                      </div>
                      <div className="text-4xl group-hover:scale-110 transition-transform duration-300">📅</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Collaborations Section */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Your Collaborations</h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Active projects and partnerships</p>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-16">
                <div className="inline-block">
                  <div className="w-12 h-12 border-4 border-blue-200 dark:border-blue-700 border-t-blue-600 dark:border-t-blue-400 rounded-full animate-spin mb-4"></div>
                  <p className="text-gray-600 dark:text-gray-400 font-medium">Loading your collaborations...</p>
                </div>
              </div>
            ) : tasks.length === 0 ? (
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 p-12 text-center shadow-sm hover:shadow-md transition-shadow">
                <div className="text-5xl mb-4">🤝</div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No active collaborations</h3>
                <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">Start building amazing projects together! Visit Discover to find collaborators and create your first task.</p>
              </div>
            ) : (
              <div className="grid gap-5">
                {tasks.map((task) => (
                  <div key={task.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 p-6 shadow-sm hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-300">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{task.title}</h3>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                            task.status === 'completed' 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                              : task.status === 'approved'
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                          }`}>
                            {task.status === 'completed' ? '✓ Completed' : task.status === 'approved' ? '⏳ Approved' : '● Open'}
                          </span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">{task.description}</p>
                        <div className="flex flex-wrap gap-2">
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">With:</span>
                            <button
                              onClick={() => handleViewCollaborator(task.collaboratorId, task.collaboratorData)}
                              className="inline-block px-3 py-1 bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-200 rounded-full text-sm font-medium hover:bg-blue-100 dark:hover:bg-blue-800 transition-colors cursor-pointer"
                            >
                              {task.collaboratorName}
                            </button>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleViewCollaborator(task.collaboratorId, task.collaboratorData)}
                        className="px-5 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300 whitespace-nowrap"
                      >
                        View Profile
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* User Detail Modal */}
          {selectedUser && selectedUserData && (
            <UserDetailModal
              user={selectedUserData}
              score={null}
              onClose={() => {
                setSelectedUser(null);
                setSelectedUserData(null);
              }}
              onStartCollaboration={handleStartCollaboration}
            />
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
