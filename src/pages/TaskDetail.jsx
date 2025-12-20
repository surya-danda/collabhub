import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, increment, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { useAuth } from '../contexts/AuthContext';
import { calculateBadges } from '../utils/scoring';
import Layout from '../components/Layout';
import TaskChat from '../components/TaskChat';
import ReviewModal from '../components/ReviewModal';
import StatusBadge from '../components/StatusBadge';

const TaskDetail = () => {
  const { taskId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [creator, setCreator] = useState(null);
  const [collaborator, setCollaborator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);

  const isCreator = task && currentUser.uid === task.creatorId;
  const isCollaborator = task && currentUser.uid === task.collaboratorId;

  useEffect(() => {
    fetchTask();
  }, [taskId]);

  const fetchTask = async () => {
    const taskDoc = await getDoc(doc(db, 'tasks', taskId));
    if (taskDoc.exists()) {
      const taskData = { id: taskDoc.id, ...taskDoc.data() };
      setTask(taskData);

      const creatorDoc = await getDoc(doc(db, 'users', taskData.creatorId));
      if (creatorDoc.exists()) setCreator(creatorDoc.data());

      const collaboratorDoc = await getDoc(doc(db, 'users', taskData.collaboratorId));
      if (collaboratorDoc.exists()) setCollaborator(collaboratorDoc.data());
    }
    setLoading(false);
  };

  const updateStatus = async (newStatus) => {
    const updateData = {
      status: newStatus,
      updatedAt: new Date()
    };

    if (newStatus === 'pending-approval') {
      updateData.completedBy = currentUser.uid;
      alert('Task submitted for approval!');
    }

    await updateDoc(doc(db, 'tasks', taskId), updateData);
    setTask({ ...task, ...updateData });
  };

  const handleApproval = async () => {
    try {
      // Update task count
      await updateDoc(doc(db, 'users', task.collaboratorId), {
        tasksCompletedCount: increment(1)
      });

      // Recalculate badges for collaborator
      const userTasksQuery = query(
        collection(db, 'tasks'),
        where('collaboratorId', '==', task.collaboratorId),
        where('status', '==', 'completed')
      );
      const userTasksSnapshot = await getDocs(userTasksQuery);
      const userTasks = userTasksSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      const newBadges = calculateBadges([...userTasks, task], collaborator.skills);
      await updateDoc(doc(db, 'users', task.collaboratorId), {
        badges: newBadges
      });

      // Show review modal IMMEDIATELY
      setShowReviewModal(true);
      
    } catch (error) {
      console.error('Error approving task:', error);
      alert('Failed to approve task');
    }
  };

  const handleCancelTask = async () => {
    if (window.confirm('Are you sure you want to cancel this task?')) {
      await updateDoc(doc(db, 'tasks', taskId), {
        status: 'cancelled',
        updatedAt: new Date()
      });
      alert('Task cancelled');
      navigate('/dashboard');
    }
  };

  const handleReviewSubmit = () => {
    setShowReviewModal(false);
    fetchTask();
    alert('Review submitted successfully!');
  };

  if (loading) return (
    <Layout>
      <div className="text-center py-12">
        <div className="inline-block w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    </Layout>
  );
  
  if (!task) return (
    <Layout>
      <div className="text-center py-12 bg-white rounded-2xl shadow-soft">
        <p className="text-neutral-600">Task not found</p>
      </div>
    </Layout>
  );

  const otherUser = isCreator ? collaborator : creator;
  const otherUserName = isCreator ? collaborator?.name : creator?.name;

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return 'bg-green-50 text-green-700 border-green-300';
      case 'pending-approval': return 'bg-yellow-50 text-yellow-700 border-yellow-300';
      case 'in-progress': return 'bg-primary-50 text-primary-700 border-primary-300';
      case 'cancelled': return 'bg-red-50 text-red-700 border-red-300';
      default: return 'bg-neutral-50 text-neutral-700 border-neutral-300';
    }
  };

  const getStatusLabel = (status) => {
    switch(status) {
      case 'pending-approval': return 'Pending Approval';
      case 'in-progress': return 'In Progress';
      default: return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/dashboard')}
          className="mb-6 flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </button>

        {/* Task Header Card */}
        <div className="bg-white rounded-2xl shadow-soft-lg border border-neutral-200 p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-neutral-900 mb-3">{task.title}</h1>
              <div className="flex items-center gap-3">
                <p className="text-neutral-600">
                  {isCreator ? `Collaborating with: ${otherUserName}` : `Task by: ${otherUserName}`}
                </p>
                {otherUser?.status && <StatusBadge status={otherUser.status} />}
              </div>
            </div>
            <span className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 ${getStatusColor(task.status)}`}>
              {getStatusLabel(task.status)}
            </span>
          </div>

          <p className="text-neutral-700 mb-4 leading-relaxed">{task.description}</p>

          {task.requiredSkills && task.requiredSkills.length > 0 && (
            <div className="mb-6">
              <span className="text-sm font-semibold text-neutral-700 mb-2 block">Required Skills:</span>
              <div className="flex flex-wrap gap-2">
                {task.requiredSkills.map((skill, idx) => (
                  <span key={idx} className="px-3 py-1 bg-primary-50 text-primary-700 text-sm font-medium rounded-full border border-primary-200">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            {/* Collaborator: Start Working */}
            {isCollaborator && task.status === 'open' && (
              <button
                onClick={() => updateStatus('in-progress')}
                className="px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold hover:from-primary-600 hover:to-primary-700 transition-all shadow-soft"
              >
                Start Working
              </button>
            )}

            {/* Collaborator: Submit for Approval */}
            {isCollaborator && task.status === 'in-progress' && (
              <button
                onClick={() => updateStatus('pending-approval')}
                className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-xl font-semibold hover:from-yellow-600 hover:to-yellow-700 transition-all shadow-soft"
              >
                Mark as Completed
              </button>
            )}

            {/* Creator: Approve & Rate */}
            {isCreator && task.status === 'pending-approval' && (
              <button
                onClick={handleApproval}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all shadow-soft"
              >
                Approve & Rate Collaborator
              </button>
            )}

            {/* Creator: Cancel Task */}
            {isCreator && (task.status === 'open' || task.status === 'in-progress') && (
              <button
                onClick={handleCancelTask}
                className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-semibold hover:from-red-600 hover:to-red-700 transition-all shadow-soft"
              >
                Cancel Task
              </button>
            )}
          </div>

          {/* Pending Approval Notice */}
          {task.status === 'pending-approval' && isCreator && (
            <div className="mt-4 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-xl">
              <div className="flex items-start gap-3">
                <svg className="w-6 h-6 text-yellow-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <p className="font-semibold text-yellow-800">Work Completed - Awaiting Your Approval</p>
                  <p className="text-sm text-yellow-700 mt-1">
                    {collaborator?.name} has marked this task as completed. Click "Approve & Rate Collaborator" to review their work.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Review Display (After Completion) */}
          {task.review && task.status === 'completed' && (
            <div className="mt-6 p-5 bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="font-bold text-green-900 text-lg">Task Completed Successfully</h3>
              </div>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl text-yellow-500">
                  {'★'.repeat(task.review.rating)}{'☆'.repeat(5-task.review.rating)}
                </span>
                <span className="text-sm font-semibold text-green-700 bg-green-200 px-3 py-1 rounded-full">
                  {task.review.rating}/5 Stars
                </span>
              </div>
              <div className="bg-white bg-opacity-60 p-4 rounded-lg">
                <p className="text-sm font-semibold text-neutral-700 mb-1">Review:</p>
                <p className="text-neutral-800 leading-relaxed">{task.review.feedback}</p>
              </div>
            </div>
          )}
        </div>

        {/* Chat Section */}
        <TaskChat taskId={taskId} />

        {/* Review Modal - THIS IS THE KEY PART */}
        {showReviewModal && collaborator && (
          <ReviewModal
            task={task}
            collaborator={collaborator}
            onClose={() => setShowReviewModal(false)}
            onSubmit={handleReviewSubmit}
          />
        )}
      </div>
    </Layout>
  );
};

export default TaskDetail;