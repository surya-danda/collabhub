import BadgeDisplay from './BadgeDisplay';
import StatusBadge from './StatusBadge';

const UserDetailModal = ({ user, score, onClose, onStartCollaboration }) => {
  if (!user) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{user.name}</h2>
            {user.status && <div className="mt-2"><StatusBadge status={user.status} /></div>}
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-2xl">
            ×
          </button>
        </div>

        {score && (
          <div className="mb-6">
            <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">{score.total}/100</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Collaboration Success Score</div>
          </div>
        )}

        {score && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-gray-100">Why This Match?</h3>
            <div className="space-y-2">
              <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded">
                <span className="text-gray-700 dark:text-gray-300">Skill Alignment</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">{score.breakdown.skillMatch}%</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded">
                <span className="text-gray-700 dark:text-gray-300">Badge Contribution</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">{score.breakdown.badgeContribution}%</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded">
                <span className="text-gray-700 dark:text-gray-300">Experience Contribution</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">{score.breakdown.experienceContribution}%</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded">
                <span className="text-gray-700 dark:text-gray-300">Availability Overlap</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">{score.breakdown.availabilityOverlap}%</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded">
                <span className="text-gray-700 dark:text-gray-300">Reliability</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">{score.breakdown.reliability}%</span>
              </div>
            </div>
          </div>
        )}

        {score && score.breakdown.relevantBadges && score.breakdown.relevantBadges.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">Relevant Badges</h3>
            <BadgeDisplay badges={score.breakdown.relevantBadges} />
          </div>
        )}

        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">Profile Details</h3>
          <div className="space-y-2 text-gray-700 dark:text-gray-300">
            <p><strong>Campus:</strong> {user.campus}</p>
            <p><strong>City:</strong> {user.city}</p>
            <p><strong>Rating:</strong> {user.rating?.toFixed(1) || 'N/A'}/5</p>
            <p><strong>Tasks Completed:</strong> {user.tasksCompletedCount || 0}</p>
            <p><strong>Availability:</strong> {user.availability || 3}/5</p>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">Skills</h3>
          <div className="flex flex-wrap gap-2">
            {user.skills?.map((skill, idx) => (
              <span key={idx} className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={onStartCollaboration}
          className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
        >
          Start Collaboration
        </button>
      </div>
    </div>
  );
};

export default UserDetailModal;
