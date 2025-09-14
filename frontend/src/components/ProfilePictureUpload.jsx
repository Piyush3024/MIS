import FileUpload from './FileUpload';
import { toast } from 'react-hot-toast';

const ProfilePictureUpload = ({ onUploadSuccess }) => {
  const handleUploadSuccess = (data) => {
    onUploadSuccess?.(data);
  };

  return (
    <div className="max-w-md mx-auto">
      <FileUpload
        fileType="image"
        maxSize={2}
        endpoint="/api/users/profile-picture"
        onUploadSuccess={handleUploadSuccess}
      />
      <p className="mt-2 text-sm text-gray-500">
        Recommended: Square image, max 2MB, JPG or PNG format
      </p>
    </div>
  );
};

export default ProfilePictureUpload; 