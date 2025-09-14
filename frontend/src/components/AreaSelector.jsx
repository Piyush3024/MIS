import  { useState, useEffect } from 'react';
import axios from "../lib/axios.js"

const AreaSelector = ({ onAreaSelect }) => {
  const [provinces, setProvinces] = useState([]);
  const [selectedProvince, setSelectedProvince] = useState('');
  const [districts, setDistricts] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [areas, setAreas] = useState([]);
  const [selectedArea, setSelectedArea] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch geographic hierarchy on component mount
  useEffect(() => {
    const fetchGeographicData = async () => {
      setLoading(true);
      try {
        const response = await axios.get('/areas/areas-hierarchy');
    //    setProvinces(response.data.provinces);
        // if (!response.ok) throw new Error('Failed to fetch data');
        
        const data = await response.data;
      
        setProvinces(data);
        setLoading(false);
        setError(null);
      } catch (err) {
        setError('Error loading geographic data. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchGeographicData();
  }, []);

  // When province changes, update districts
  const handleProvinceChange = (e) => {
    const provinceId = e.target.value;
    setSelectedProvince(provinceId);
    
    // Reset subsequent selections
    setSelectedDistrict('');
    setSelectedCity('');
    setSelectedArea('');
    
    // Find selected province's districts
    if (provinceId) {
      const selectedProvinceData = provinces.find(p => p.province_id.toString() === provinceId);
      setDistricts(selectedProvinceData?.districts || []);
      setCities([]);
      setAreas([]);
    } else {
      setDistricts([]);
    }
  };

  // When district changes, update cities
  const handleDistrictChange = (e) => {
    const districtId = e.target.value;
    setSelectedDistrict(districtId);
    
    // Reset subsequent selections
    setSelectedCity('');
    setSelectedArea('');
    
    // Find selected district's cities
    if (districtId) {
      const selectedDistrictData = districts.find(d => d.district_id.toString() === districtId);
      setCities(selectedDistrictData?.cities || []);
      setAreas([]);
    } else {
      setCities([]);
    }
  };

  // When city changes, update areas
  const handleCityChange = (e) => {
    const cityId = e.target.value;
    setSelectedCity(cityId);
    
    // Reset area selection
    setSelectedArea('');
    
    // Find selected city's areas
    if (cityId) {
      const selectedCityData = cities.find(c => c.city_id.toString() === cityId);
      setAreas(selectedCityData?.areas || []);
    } else {
      setAreas([]);
    }
  };

  // When area changes, trigger callback
  const handleAreaChange = (e) => {
    const areaId = e.target.value;
    setSelectedArea(areaId);
    
    // Find full area data to pass to parent
    if (areaId) {
      const selectedAreaData = areas.find(a => a.area_id.toString() === areaId);
      if (selectedAreaData && typeof onAreaSelect === 'function') {
        onAreaSelect(selectedAreaData);
      }
    }
  };

  if (loading) return <div className="text-center my-4">Loading geographic data...</div>;
  if (error) return <div className="text-red-500 my-4">{error}</div>;

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="province" className="block text-sm font-medium text-gray-700">Province</label>
        <select 
          id="province"
          value={selectedProvince}
          onChange={handleProvinceChange}
          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        >
          <option value="">Select Province</option>
          {provinces.map(province => (
            <option key={province.province_id} value={province.province_id}>
              {province.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="district" className="block text-sm font-medium text-gray-700">District</label>
        <select 
          id="district"
          value={selectedDistrict}
          onChange={handleDistrictChange}
          disabled={!selectedProvince}
          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        >
          <option value="">Select District</option>
          {districts.map(district => (
            <option key={district.district_id} value={district.district_id}>
              {district.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="city" className="block text-sm font-medium text-gray-700">City</label>
        <select 
          id="city"
          value={selectedCity}
          onChange={handleCityChange}
          disabled={!selectedDistrict}
          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        >
          <option value="">Select City</option>
          {cities.map(city => (
            <option key={city.city_id} value={city.city_id}>
              {city.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="area" className="block text-sm font-medium text-gray-700">Area</label>
        <select 
          id="area"
          value={selectedArea}
          onChange={handleAreaChange}
          disabled={!selectedCity}
          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        >
          <option value="">Select Area</option>
          {areas.map(area => (
            <option key={area.area_id} value={area.area_id}>
              {area.name} (Ward {area.ward_no})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default AreaSelector;