import { useEffect, useState } from "react";
import CourseCard from "./CourseCard.jsx";
import axios from "../../lib/axios.js";
import toast from "react-hot-toast";
import LoadingSpinner from "../LoadingSpinner.jsx";

const PopularCourses = () => {
	const [recommendations, setRecommendations] = useState([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const fetchRecommendations = async () => {
			try {
				const res = await axios.get("/courses/recommendations");
				setRecommendations(res.data);
			} catch (error) {
				toast.error(error.response.data.message || "An error occurred while fetching recommendations");
			} finally {
				setIsLoading(false);
			}
		};

		fetchRecommendations();
	}, []);

	if (isLoading) return <LoadingSpinner />;

	return (
		<div className='mt-8'>
			<h3 className='text-2xl font-semibold text-emerald-400'>Popular Courses</h3>
			<div className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg: grid-col-3'>
				{recommendations.map((course) => (
					<CourseCard key={course._id} course={course} />
				))}
			</div>
		</div>
	);
};
export default PopularCourses;
