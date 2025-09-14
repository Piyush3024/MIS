

import { motion } from 'framer-motion';

const SemesterSelector = ({ onSemesterSelect, selectedSemester, semesters = [] }) => {
  const handleSemesterChange = (e) => {
    const value = e.target.value;
    // Convert to number if it's a numeric string, otherwise pass as is
    const semesterValue = value === "" ? "" : Number(value);
    onSemesterSelect(semesterValue);
  };

  return (
    <motion.div 
      className="flex flex-col items-center"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <label className="block text-gray-700 mb-3 text-lg font-medium">
        Select Semester
      </label>
      <div className="relative">
        <select
          className="bg-white/80 backdrop-blur-sm text-gray-800 p-4 rounded-2xl w-80 border border-gray-300 
                     focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300
                     appearance-none cursor-pointer hover:bg-emerald-50"
          value={selectedSemester || ""} // Ensure empty string for no selection
          onChange={handleSemesterChange}
        >
          <option value="" disabled className="bg-white text-gray-500">
            Choose a semester...
          </option>
          {semesters.map((semester) => (
            <option 
              key={semester.semester_id} 
              value={semester.semester_id} 
              className="bg-white"
            >
              {semester.semester_name || `Semester ${semester.semester_number}`}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </motion.div>
  );
};

export default SemesterSelector;