import React from "react";
import { TrophyIcon, PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { Input, TextArea } from "../../components/shared";

const AchievementsStep = ({ 
  formData, 
  updateAchievement, 
  removeAchievement, 
  addAchievement 
}) => {
  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <TrophyIcon className="h-6 w-6 mr-2 text-primary-600" />
          Achievements & Awards
        </h2>
        <p className="text-gray-600 mt-1">
          Add your professional achievements, awards, and recognitions
        </p>
      </div>

      {formData.achievements.map((achievement, index) => (
        <div key={achievement.id} className="border border-gray-200 rounded-lg p-4 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">
              Achievement #{index + 1}
            </h3>
            <button
              type="button"
              onClick={() => removeAchievement(index)}
              className="text-red-600 hover:text-red-800 p-1"
            >
              <TrashIcon className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Achievement/Award Title"
              value={achievement.title}
              onChange={(e) => updateAchievement(index, "title", e.target.value)}
              placeholder="e.g., Employee of the Year, Best Innovation Award"
            />
            <Input
              label="Year"
              type="number"
              value={achievement.year}
              onChange={(e) => updateAchievement(index, "year", e.target.value)}
              min="1950"
              max={new Date().getFullYear()}
            />
          </div>
          <TextArea
            label="Description"
            value={achievement.description}
            onChange={(e) => updateAchievement(index, "description", e.target.value)}
            rows={3}
            placeholder="Describe the achievement, award, or recognition..."
          />
        </div>
      ))}

      <button
        type="button"
        onClick={addAchievement}
        className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-primary-500 hover:text-primary-600 transition-colors flex items-center justify-center"
      >
        <PlusIcon className="w-5 h-5 mr-2" />
        Add Another Achievement
      </button>
    </div>
  );
};

export default AchievementsStep;
