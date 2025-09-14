// import { useEnrolledStore } from "../stores/useEnrolledStore.js";
// import { Trash, BanknoteIcon, BookX } from "lucide-react";
// import { useState } from "react";


// const EnrolledCourse = ({ item, isSelected, onSelect }) => {
//   //    const {removeFromEnrolled, updateQuantity} = useEnrolledStore()
//   const { removeFromEnrolled } = useEnrolledStore();
//   const [isRemoving, setIsRemoving] = useState(false);

//   const handleRemove = async () => {
//     if (isRemoving) return;

//     try {
//       setIsRemoving(true);
     
//       await removeFromEnrolled(item._id);
//     } catch (error) {
//       console.error("Error removing course:", error);
//     } finally {
//       setIsRemoving(false);
//     }
//   };
//   return (
//     <div className="rounded-lg border p-4 shadow-sm border-gray-200 bg-white md:p-6">
//       <div className="space-y-4 md:flex md:items-center md:justify-between md:gap-6 md:space-y-0">
//         <div className="shrink-0 md:order-1">
//           <img className="h-20 md:h-32 rounded object-cover" src={item.image} />
//         </div>
//         <label className="sr-only">Choose quantity:</label>

//         <div className="flex items-center justify-between md:order-3 md:justify-end">
//           <div className="flex items-center gap-2"></div>

//           <div className="text-end md:order-4 md:w-32">
//             <p className="text-base font-bold text-emerald-400">
//               Rs.{item.price}
//             </p>
//           </div>
//           <button
//               className={`inline-flex items-center text-sm font-medium ${
//                 isSelected
//                   ? "text-red-400 hover:text-red-300"
//                   : "text-emerald-400 hover:text-emerald-300"
//               }`}
//               onClick={onSelect}
//             >
//               {isSelected ? <BookX /> : <BanknoteIcon />}
//             </button>
//         </div>

//         <div className="w-full min-w-0 flex-1 space-y-4 md:order-2 md:max-w-md">
//           <p className="text-base font-medium text-gray-800 hover:text-emerald-400 hover:underline">
//             {item.name}
//           </p>
//           <p className="text-sm text-gray-600">{item.description}</p>

//           <div className="flex items-center gap-4">
//             <button
//               className={`inline-flex items-center text-sm font-medium 
//           ${
//             isRemoving
//               ? "text-gray-600 cursor-not-allowed"
//               : "text-red-400 hover:text-red-300 hover:underline"
//           }`}
//               onClick={handleRemove}
//               disabled={isRemoving}
//             >
//               <Trash />
//             </button>
//             {/* <button
//               className={`inline-flex items-center text-sm font-medium ${
//                 isSelected
//                   ? "text-red-400 hover:text-red-300"
//                   : "text-emerald-400 hover:text-emerald-300"
//               }`}
//               onClick={onSelect}
//             >
//               {isSelected ? "Cancel" : "Pay"}
//             </button> */}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default EnrolledCourse;
