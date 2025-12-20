import { useState } from 'react';
import BadgeDisplay from '../components/BadgeDisplay';
import Layout from '../components/Layout';
import ProfileEditor from '../components/ProfileEditor';
import ProjectManager from '../components/ProjectManager';
import StatusSelector from '../components/StatusSelector';
import { useAuth } from '../contexts/AuthContext';
import './Profile.css';

const Profile = () => {
  const { userProfile } = useAuth();
  const [editing, setEditing] = useState(false);

  const getAvailabilityStatus = (availability) => {
    if (!availability) return { status: 'NOT AVAILABLE', emoji: '❌', color: 'red' };
    if (availability <= 2) return { status: 'NOT AVAILABLE', emoji: '❌', color: 'red' };
    if (availability <= 4) return { status: 'MAYBE AVAILABLE', emoji: '⚠️', color: 'yellow' };
    return { status: 'FULLY AVAILABLE', emoji: '✅', color: 'green' };
  };

  if (!userProfile) return (
    <Layout>
      <div className="text-center py-12">
        <div className="inline-block w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        {editing ? (
          <ProfileEditor profile={userProfile} onSave={() => setEditing(false)} />
        ) : (
          <div className="space-y-6">
            {/* Header Card */}
            <div className="bg-white rounded-2xl shadow-soft-lg border border-neutral-200 overflow-hidden">
              <div className="h-32 bg-gradient-to-r from-primary-400 via-primary-500 to-navy-500"></div>
              <div className="px-8 pb-8">
                <div className="flex justify-between items-start -mt-16">
                  <div className="flex items-end gap-4">
                    <div className="w-32 h-32 bg-gradient-to-br from-primary-400 to-navy-500 rounded-2xl flex items-center justify-center text-white font-bold text-4xl shadow-soft-lg border-4 border-white">
                      {userProfile.name?.charAt(0)}
                    </div>
                    <div className="mb-2">
                      <h1 className="text-3xl font-bold text-neutral-900">{userProfile.name}</h1>
                      <p className="text-neutral-600">{userProfile.email}</p>
                      <p className="text-sm text-neutral-500 mt-1">{userProfile.campus} • {userProfile.city}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setEditing(true)}
                    className="mt-4 px-6 py-2 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors shadow-soft"
                  >
                    Edit Profile
                  </button>
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-neutral-700 mb-3">Activity Status</h3>
                  <StatusSelector currentStatus={userProfile.status} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
                  {/* Rating Box */}
                  <div className="metric-box bg-white dark:bg-slate-800 rounded-xl border-2 border-yellow-300 dark:border-yellow-600 p-6 text-center hover:shadow-lg transition-all">
                    <div className="mb-3">
                      <span className="text-4xl">⭐</span>
                    </div>
                    <div className="text-yellow-700 dark:text-yellow-400 text-xs font-semibold uppercase tracking-wide mb-2">Rating</div>
                    <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-500">
                      {userProfile.rating?.toFixed(1) || 'N/A'}
                    </div>
                    <div className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">/5.0</div>
                  </div>

                  {/* Projects Box */}
                  <div className="metric-box bg-white dark:bg-slate-800 rounded-xl border-2 border-blue-300 dark:border-blue-600 p-6 text-center hover:shadow-lg transition-all">
                    <div className="mb-3">
                      <span className="text-4xl">📁</span>
                    </div>
                    <div className="text-blue-700 dark:text-blue-400 text-xs font-semibold uppercase tracking-wide mb-2">Projects</div>
                    <div className="text-3xl font-bold text-blue-600 dark:text-blue-500">
                      {userProfile.tasksCompletedCount || 0}
                    </div>
                    <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">Completed</div>
                  </div>

                  {/* Availability Box */}
                  <div className="metric-box bg-white dark:bg-slate-800 rounded-xl border-2 border-green-300 dark:border-green-600 p-6 text-center hover:shadow-lg transition-all">
                    <div className="mb-3">
                      <span className="text-4xl">📅</span>
                    </div>
                    <div className="text-green-700 dark:text-green-400 text-xs font-semibold uppercase tracking-wide mb-2">Availability</div>
                    <div className="text-3xl font-bold text-green-600 dark:text-green-500 mb-2">
                      {userProfile.availability || 0}
                    </div>
                    <div className="text-xs text-green-600 dark:text-green-400 mb-3">/5</div>
                    
                    {/* Dynamic Status Display */}
                    {(() => {
                      const availStatus = getAvailabilityStatus(userProfile.availability);
                      const statusColors = {
                        red: 'text-red-600 dark:text-red-400',
                        yellow: 'text-yellow-600 dark:text-yellow-400',
                        green: 'text-green-600 dark:text-green-400'
                      };
                      
                      return (
                        <div className={`${statusColors[availStatus.color]} text-xs font-bold uppercase tracking-wider animate-pulse`}>
                          {availStatus.emoji} {availStatus.status}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Verified Status Box */}
                  <div className="metric-box bg-white dark:bg-slate-800 rounded-xl border-2 border-purple-300 dark:border-purple-600 p-6 text-center hover:shadow-lg transition-all">
                    <div className="mb-3">
                      <span className="text-4xl">{userProfile.verified ? '✅' : '⏳'}</span>
                    </div>
                    <div className="text-purple-700 dark:text-purple-400 text-xs font-semibold uppercase tracking-wide mb-2">Status</div>
                    <div className="text-3xl font-bold text-purple-600 dark:text-purple-500">
                      {userProfile.verified ? 'Verified' : 'Pending'}
                    </div>
                    <div className="text-xs text-purple-600 dark:text-purple-400 mt-1">{userProfile.verified ? '✓ Confirmed' : 'Review'}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Badges Section */}
            <div className="bg-white rounded-2xl shadow-soft border border-neutral-200 p-6">
              <div className="heading-container badges-heading">
                <h2 className="text-xl font-semibold text-blue-600 mb-4">🏆 Earned Badges</h2>
              </div>
              <BadgeDisplay badges={userProfile.badges} />
            </div>

            {/* Skills Section */}
            <div className="bg-white rounded-2xl shadow-soft border border-neutral-200 p-6">
              <div className="heading-container skills-heading">
                <h2 className="text-xl font-semibold text-blue-600 mb-4">⚡ Skills</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {userProfile.skills?.map((skill, idx) => (
                  <span key={idx} className="px-4 py-2 bg-primary-50 text-primary-700 font-medium rounded-full border border-primary-200">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Projects Section */}
            <div className="bg-white rounded-2xl shadow-soft border border-neutral-200 p-6">
              <div className="heading-container projects-heading">
                <h2 className="text-xl font-semibold text-blue-600 mb-4">📁 Projects</h2>
              </div>
              <ProjectManager projects={userProfile.projects} />
            </div>

            {/* Reviews Section */}
            {userProfile.reviews && userProfile.reviews.length > 0 && (
              <div className="bg-white rounded-2xl shadow-soft border border-neutral-200 p-6">
                <div className="heading-container reviews-heading">
                  <h2 className="text-xl font-semibold text-blue-600 mb-4">⭐ Recent Reviews</h2>
                </div>
                <div className="space-y-3">
                  {userProfile.reviews.slice(-5).reverse().map((review, idx) => (
                    <div key={idx} className="p-4 bg-neutral-50 rounded-xl border border-neutral-200">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-semibold text-neutral-900">{review.reviewerName}</span>
                        <span className="text-yellow-500 text-lg">{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span>
                      </div>
                      <p className="text-sm text-neutral-700">{review.feedback}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Profile;