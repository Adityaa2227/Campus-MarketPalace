export default function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 animate-pulse">
      <div className="h-56 bg-gray-200"></div>
      <div className="p-5 space-y-3">
        <div className="flex justify-between">
          <div className="h-6 bg-gray-200 rounded w-2/3"></div>
          <div className="h-6 bg-gray-200 rounded w-1/4"></div>
        </div>
        <div className="h-4 bg-gray-200 rounded w-full"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        <div className="border-t pt-4 mt-4 flex items-center justify-between">
           <div className="flex items-center gap-2">
             <div className="w-8 h-8 rounded-full bg-gray-200"></div>
             <div className="flex flex-col gap-1">
               <div className="h-3 bg-gray-200 rounded w-20"></div>
               <div className="h-2 bg-gray-200 rounded w-12"></div>
             </div>
           </div>
           <div className="w-16 h-8 bg-gray-200 rounded"></div>
        </div>
      </div>
    </div>
  );
}
