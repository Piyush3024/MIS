import { useState } from 'react';
import FileUpload from '../FileUpload';
import { toast } from 'react-hot-toast';

const StudyMaterialUpload = ({ topicId, onUploadSuccess }) => {
  const [materialType, setMaterialType] = useState('');
  const [materialTypes, setMaterialTypes] = useState([]);

  // Fetch material types when component mounts
  useState(() => {
    const fetchMaterialTypes = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/material-types`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const data = await response.json();
        if (data.success) {
          setMaterialTypes(data.data);
        }
      } catch (error) {
        toast.error('Error fetching material types');
      }
    };

    fetchMaterialTypes();
  }, []);

  const handleUploadSuccess = (data) => {
    onUploadSuccess?.(data);
  };

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">
          Material Type
        </label>
        <select
          value={materialType}
          onChange={(e) => setMaterialType(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          required
        >
          <option value="">Select Material Type</option>
          {materialTypes.map((type) => (
            <option key={type.type_id} value={type.type_id}>
              {type.type_name}
            </option>
          ))}
        </select>
      </div>

      <FileUpload
        fileType="document"
        maxSize={10}
        endpoint="/api/files/upload"
        additionalData={{
          material_type_id: materialType,
          topic_id: topicId
        }}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  );
};

export default StudyMaterialUpload; 