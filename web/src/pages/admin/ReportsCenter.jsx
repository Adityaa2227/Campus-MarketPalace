import { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function ReportsCenter() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
       const res = await axios.get('/admin/reports');
       setReports(res.data);
    } catch(err) {
       console.error(err);
    } finally {
       setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
       <h1 className="text-2xl font-bold text-white">Reports Resolution Center</h1>

       <div className="glass-card overflow-hidden">
          <table className="w-full text-left">
             <thead>
                <tr className="border-b border-white/10 text-gray-500 text-xs uppercase">
                   <th className="p-4">Type</th>
                   <th className="p-4">Target</th>
                   <th className="p-4">Reason</th>
                   <th className="p-4">Severity</th>
                   <th className="p-4">Status</th>
                   <th className="p-4 text-right">Action</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-white/5 text-sm text-gray-300">
                {reports.map(report => (
                   <tr key={report._id} className="hover:bg-white/5">
                      <td className="p-4 font-bold">{report.type}</td>
                      <td className="p-4">{report.target}</td>
                      <td className="p-4 text-gray-400">{report.reason}</td>
                      <td className="p-4">
                         <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                             report.severity === 'Critical' ? 'bg-red-500/20 text-red-500' :
                             report.severity === 'High' ? 'bg-orange-500/20 text-orange-500' :
                             'bg-blue-500/20 text-blue-500'
                         }`}>
                            {report.severity}
                         </span>
                      </td>
                      <td className="p-4">
                         {report.status === 'Resolved' ? (
                            <span className="flex items-center gap-1 text-green-500"><CheckCircle className="w-3 h-3"/> Resolved</span>
                         ) : (
                            <span className="flex items-center gap-1 text-yellow-500"><AlertTriangle className="w-3 h-3"/> Pending</span>
                         )}
                      </td>
                      <td className="p-4 text-right">
                         <button className="text-cyan-400 hover:underline">View & Resolve</button>
                      </td>
                   </tr>
                ))}
             </tbody>
          </table>
       </div>
    </div>
  );
}
