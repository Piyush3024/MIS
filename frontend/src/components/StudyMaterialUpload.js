import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const StudyMaterialUpload = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject_id: '',
    chapter_id: '',
    topic_id: '',
    material_type_id: '',
    file: null
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size should be less than 10MB');
        return;
      }
      setFormData(prev => ({
        ...prev,
        file
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('subject_id', formData.subject_id);
      formDataToSend.append('chapter_id', formData.chapter_id);
      formDataToSend.append('topic_id', formData.topic_id);
      formDataToSend.append('material_type_id', formData.material_type_id);
      formDataToSend.append('file', formData.file);

      const response = await axios.post('/api/study-materials/upload', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.data.success) {
        toast.success('Study material uploaded successfully');
        navigate('/study-materials');
      }
    } catch (error) {
      console.error('Error uploading study material:', error);
      toast.error(error.response?.data?.message || 'Error uploading study material');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Upload Study Material</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows="3"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Subject</label>
          <select
            name="subject_id"
            value={formData.subject_id}
            onChange={handleChange}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          >
            <option value="">Select Subject</option>
            {/* Add your subjects here */}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Chapter (Optional)</label>
          <select
            name="chapter_id"
            value={formData.chapter_id}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          >
            <option value="">Select Chapter</option>
            {/* Add your chapters here */}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Topic (Optional)</label>
          <select
            name="topic_id"
            value={formData.topic_id}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          >
            <option value="">Select Topic</option>
            {/* Add your topics here */}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Material Type</label>
          <select
            name="material_type_id"
            value={formData.material_type_id}
            onChange={handleChange}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          >
            <option value="">Select Material Type</option>
            {/* Add your material types here */}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">File</label>
          <input
            type="file"
            onChange={handleFileChange}
            required
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
            className="mt-1 block w-full"
          />
          <p className="mt-1 text-sm text-gray-500">
            Supported formats: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX (Max size: 10MB)
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-gray-800 bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {loading ? 'Uploading...' : 'Upload Material'}
        </button>
      </form>
    </div>
  );
};

export default StudyMaterialUpload; 