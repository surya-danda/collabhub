import React, { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { useAuth } from '../contexts/AuthContext';

const ProfileEditor = ({ profile, onSave }) => {
  const { currentUser } = useAuth();
  const [name, setName] = useState(profile.name || '');
  const [campus, setCampus] = useState(profile.campus || '');
  const [city, setCity] = useState(profile.city || '');
  const [skills, setSkills] = useState(profile.skills?.join(', ') || '');
  const [availability, setAvailability] = useState(profile.availability || 3);
  const [saving, setSaving] = useState(false);

  const getAvailabilityStatus = (availValue) => {
    const value = parseInt(availValue);
    if (!value || value <= 2) return { status: 'NOT AVAILABLE', emoji: '❌', color: 'red' };
    if (value <= 4) return { status: 'MAYBE AVAILABLE', emoji: '⚠️', color: 'yellow' };
    return { status: 'FULLY AVAILABLE', emoji: '✅', color: 'green' };
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const userRef = doc(db, 'users', currentUser.uid);
      const updatedData = {
        name,
        campus,
        city,
        skills: skills.split(',').map(s => s.trim()).filter(s => s),
        availability: parseInt(availability)
      };
      await updateDoc(userRef, updatedData);
      onSave();
    } catch (error) {
      console.error('Error updating profile:', error);
    }
    setSaving(false);
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 border border-gray-200 dark:border-slate-700">
      <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-gray-100">✏️ Edit Profile</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-6">Update your profile information below</p>
      
      <div className="space-y-6">
        {/* Name Field */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>

        {/* Campus Field */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Campus</label>
          <input
            type="text"
            placeholder="Enter your campus"
            value={campus}
            onChange={(e) => setCampus(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>

        {/* City Field */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">City</label>
          <input
            type="text"
            placeholder="Enter your city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>

        {/* Skills Field */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Skills (comma-separated)</label>
          <input
            type="text"
            placeholder="e.g., React, Python, Design, Project Management"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>

        {/* Availability Field with Dynamic Status */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
              📅 Availability
            </label>
            <div className="text-right">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {availability}/5
              </div>
              {(() => {
                const availStatus = getAvailabilityStatus(availability);
                const statusColors = {
                  red: 'text-red-600 dark:text-red-400',
                  yellow: 'text-yellow-600 dark:text-yellow-400',
                  green: 'text-green-600 dark:text-green-400'
                };
                
                return (
                  <div className={`${statusColors[availStatus.color]} text-sm font-bold uppercase tracking-wider transition-all duration-300`}>
                    {availStatus.emoji} {availStatus.status}
                  </div>
                );
              })()}
            </div>
          </div>
          
          <input
            type="range"
            min="1"
            max="5"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500 hover:accent-green-600 transition-all"
          />
          
          {/* Availability Status Indicator Bars */}
          <div className="flex gap-1 mt-4">
            {[1, 2, 3, 4, 5].map((level) => {
              const availStatus = getAvailabilityStatus(availability);
              const isActive = parseInt(availability) >= level;
              const barColor = parseInt(availability) <= 2 ? 'bg-red-500' : parseInt(availability) <= 4 ? 'bg-yellow-500' : 'bg-green-500';
              
              return (
                <div
                  key={level}
                  className={`flex-1 h-2 rounded-full transition-all duration-300 ${
                    isActive ? barColor : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                />
              );
            })}
          </div>
          
          <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900 rounded-lg border border-blue-200 dark:border-blue-700">
            <p className="text-xs text-blue-700 dark:text-blue-300">
              <strong>1-2:</strong> Not Available | <strong>3-4:</strong> Maybe Available | <strong>5:</strong> Fully Available
            </p>
          </div>
        </div>

        {/* Save and Cancel Buttons */}
        <div className="flex gap-4 pt-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
          >
            {saving ? '💾 Saving...' : '💾 Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileEditor;
