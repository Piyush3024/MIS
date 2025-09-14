

import { useState, useEffect } from "react";
import axios from "../lib/axios.js";

const MaterialType = ({ selectedType, onChange, disabled }) => {
  const [materialTypes, setMaterialTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch material types on component mount
  useEffect(() => {
    const fetchMaterialData = async () => {
      setLoading(true);
      try {
        const response = await axios.get("/material-types");
        const data = await response.data;
        setMaterialTypes(data);
        setError(null);
      } catch (err) {
        setError("Error loading material type data. Please try again later.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchMaterialData();
  }, []);

  // Handle type selection change
  const handleTypeChange = (e) => {
    const typeId = e.target.value;
    console.log();
    onChange(typeId);
  };

  if (loading)
    return (
      <div className="text-center my-2 text-gray-600">
        Loading Material Type data...
      </div>
    );
  if (error) return <div className="text-red-500 my-2">{error}</div>;

  return (
    <select
      id="material_type_id"
      value={selectedType}
      onChange={handleTypeChange}
      // className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
      className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      disabled={disabled}
   
    >
      <option  value="">Select Material Type</option>
      {materialTypes.map((materialType) => (
        <option
        className=""
          key={materialType.material_type_id}
          value={materialType.material_type_id}
           // Dark background for options
        >
          {materialType.type_name}
        </option>
      ))}
    </select>
  );
};

export default MaterialType;
