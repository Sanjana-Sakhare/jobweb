import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');

  const { user } = useContext(AuthContext);

  const fetchData = async () => {
    try {
      const [usersRes, jobsRes, appsRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/jobs'),
        api.get('/admin/applications')
      ]);
      setUsers(usersRes.data);
      setJobs(jobsRes.data);
      setApplications(appsRes.data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user? Action cannot be undone.')) {
      try {
        await api.delete(`/admin/users/${id}`);
        fetchData();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting user');
      }
    }
  };

  const handleDeleteJob = async (id) => {
    if (window.confirm('Delete this job from the platform?')) {
      try {
        await api.delete(`/admin/jobs/${id}`);
        fetchData();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting job');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="bg-gradient-to-r from-red-900 to-red-700 rounded-3xl p-8 md:p-10 text-white shadow-xl flex items-center justify-between">
        <div>
          <span className="bg-white/20 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-4 inline-block border border-white/30">Superadmin Interface</span>
          <h1 className="text-3xl md:text-4xl font-extrabold mb-2">Platform Control Center</h1>
          <p className="text-red-100">Welcome back, {user?.name}. You have full system privileges.</p>
        </div>
        <div className="hidden md:flex gap-4">
           <div className="bg-black/30 backdrop-blur-md rounded-2xl p-4 text-center min-w-[120px]">
              <div className="text-3xl font-bold mb-1">{users.length}</div>
              <div className="text-xs uppercase tracking-wider font-semibold text-red-200">Total Users</div>
           </div>
           <div className="bg-black/30 backdrop-blur-md rounded-2xl p-4 text-center min-w-[120px]">
              <div className="text-3xl font-bold mb-1">{jobs.length}</div>
              <div className="text-xs uppercase tracking-wider font-semibold text-red-200">Active Jobs</div>
           </div>
           <div className="bg-black/30 backdrop-blur-md rounded-2xl p-4 text-center min-w-[120px]">
              <div className="text-3xl font-bold mb-1">{applications.length}</div>
              <div className="text-xs uppercase tracking-wider font-semibold text-red-200">Applications</div>
           </div>
        </div>
      </div>

      <div className="flex gap-4 border-b border-gray-200 pb-2">
        <button onClick={() => setActiveTab('users')} className={`px-4 py-2 font-bold text-sm uppercase tracking-wider transition-colors border-b-2 ${activeTab === 'users' ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>
          Manage Users
        </button>
        <button onClick={() => setActiveTab('jobs')} className={`px-4 py-2 font-bold text-sm uppercase tracking-wider transition-colors border-b-2 ${activeTab === 'jobs' ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>
          Manage Platform Jobs
        </button>
      </div>

      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
             <thead className="bg-gray-50 text-gray-600">
                <tr>
                   <th className="p-4 font-semibold text-sm">Name & Email</th>
                   <th className="p-4 font-semibold text-sm">Role</th>
                   <th className="p-4 font-semibold text-sm">Joined</th>
                   <th className="p-4 font-semibold text-sm text-right">Actions</th>
                </tr>
             </thead>
             <tbody>
               {users.map(u => (
                 <tr key={u._id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="p-4">
                       <div className="font-bold text-gray-900">{u.name}</div>
                       <div className="text-sm text-gray-500">{u.email}</div>
                    </td>
                    <td className="p-4">
                       <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                         u.role === 'admin' ? 'bg-red-100 text-red-700' :
                         u.role === 'recruiter' ? 'bg-purple-100 text-purple-700' :
                         'bg-blue-100 text-blue-700'
                       }`}>
                         {u.role}
                       </span>
                    </td>
                    <td className="p-4 text-sm text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 text-right">
                       {u.role !== 'admin' && (
                         <button onClick={() => handleDeleteUser(u._id)} className="text-red-500 font-semibold hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
                           Delete User
                         </button>
                       )}
                    </td>
                 </tr>
               ))}
             </tbody>
          </table>
        </div>
      )}

      {activeTab === 'jobs' && (
         <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
         <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-600">
               <tr>
                  <th className="p-4 font-semibold text-sm">Job Information</th>
                  <th className="p-4 font-semibold text-sm">Company Control</th>
                  <th className="p-4 font-semibold text-sm text-right">Actions</th>
               </tr>
            </thead>
            <tbody>
              {jobs.map(j => (
                <tr key={j._id} className="border-b border-gray-50 hover:bg-gray-50">
                   <td className="p-4">
                      <div className="font-bold text-gray-900">{j.title}</div>
                      <div className="text-sm text-gray-500">{j.company} • {j.location}</div>
                   </td>
                   <td className="p-4">
                      <div className="text-sm font-medium text-gray-900">Created by: {j.createdBy?.name || 'Unknown'}</div>
                      <div className="text-sm text-gray-500">{j.createdBy?.email}</div>
                   </td>
                   <td className="p-4 text-right">
                      <button onClick={() => handleDeleteJob(j._id)} className="text-red-500 font-semibold hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
                        Force Delete
                      </button>
                   </td>
                </tr>
              ))}
            </tbody>
         </table>
       </div>
      )}

    </div>
  );
};

export default AdminDashboard;
