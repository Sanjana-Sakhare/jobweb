import { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const RecruiterDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('post'); // post, my-jobs, applicants

  // New Job Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [company, setCompany] = useState('');
  const [salary, setSalary] = useState('');
  const [location, setLocation] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [message, setMessage] = useState(null);

  const { user } = useContext(AuthContext);

  const fetchData = async () => {
    try {
      const [applicationsRes, jobsRes] = await Promise.all([
        api.get('/applications/applicants'),
        api.get('/jobs')
      ]);
      
      setApplicants(applicationsRes.data);
      // Filter only jobs created by this recruiter
      const myJobs = jobsRes.data.filter(job => job.createdBy?._id === user?._id);
      setJobs(myJobs);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handlePostJob = async (e) => {
    e.preventDefault();
    setIsPosting(true);
    setMessage(null);

    try {
      await api.post('/jobs', { title, description, company, salary: Number(salary), location });
      setMessage({ type: 'success', text: 'Job posted successfully!' });
      setTitle(''); setDescription(''); setCompany(''); setSalary(''); setLocation('');
      fetchData(); // Refresh list
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to post job' });
    } finally {
      setIsPosting(false);
    }
  };

  const handleUpdateStatus = async (appId, newStatus) => {
    try {
      await api.put(`/applications/${appId}/status`, { status: newStatus });
      fetchData(); // Refresh list to get updated statuses
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating status');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if(window.confirm('Are you sure you want to delete this job?')) {
      try {
        await api.delete(`/jobs/${jobId}`);
        fetchData();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting job');
      }
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-gradient-to-r from-gray-900 to-indigo-900 rounded-3xl p-8 md:p-10 text-white shadow-xl mb-8 flex items-center justify-between">
        <div>
          <span className="bg-blue-500/20 text-blue-200 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-4 inline-block">Recruiter Panel</span>
          <h1 className="text-3xl md:text-4xl font-extrabold mb-2">Welcome, {user?.name}</h1>
          <p className="text-gray-300">Manage your job postings and review applications</p>
        </div>
        <div className="hidden md:flex gap-4 text-center">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 min-w-[120px]">
                <div className="text-3xl font-bold text-white mb-1">{jobs.length}</div>
                <div className="text-sm text-gray-300 font-medium">Active Jobs</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 min-w-[120px]">
                <div className="text-3xl font-bold text-white mb-1">{applicants.length}</div>
                <div className="text-sm text-gray-300 font-medium">Applicants</div>
            </div>
        </div>
      </div>

      <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('post')}
          className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${
            activeTab === 'post' ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          Post a New Job
        </button>
        <button
          onClick={() => setActiveTab('my-jobs')}
          className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${
            activeTab === 'my-jobs' ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          Manage Jobs
        </button>
        <button
          onClick={() => setActiveTab('applicants')}
          className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
            activeTab === 'applicants' ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
          }`}
        >
          Review Applicants
          {applicants.filter(a => a.status === 'pending').length > 0 && (
            <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
              {applicants.filter(a => a.status === 'pending').length} New
            </span>
          )}
        </button>
      </div>

      {activeTab === 'post' && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Create Job Posting</h2>
          
          {message && (
            <div className={`mb-6 p-4 rounded-xl text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handlePostJob} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Job Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Senior Frontend Developer"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Company Name</label>
              <input
                type="text"
                required
                placeholder="Google, Amazon, etc."
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
              <input
                type="text"
                required
                placeholder="e.g. Remote, New York"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Yearly Salary ($)</label>
              <input
                type="number"
                required
                placeholder="120000"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Job Description & Requirements</label>
              <textarea
                required
                rows="6"
                placeholder="Describe the role, responsibilities, and required qualifications..."
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all resize-y"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              ></textarea>
            </div>

            <div className="md:col-span-2 flex justify-end mt-2">
              <button
                type="submit"
                disabled={isPosting}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-8 rounded-xl transition-all shadow-lg shadow-blue-200 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isPosting ? 'Publishing...' : 'Publish Job Listing'}
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'my-jobs' && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-5 font-bold text-gray-700">Role & Company</th>
                <th className="p-5 font-bold text-gray-700">Posted On</th>
                <th className="p-5 font-bold text-gray-700">Salary</th>
                <th className="p-5 font-bold text-gray-700 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-gray-500">
                    You haven't posted any jobs yet.
                  </td>
                </tr>
              ) : (
                jobs.map(job => (
                  <tr key={job._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="p-5">
                      <div className="font-bold text-gray-900">{job.title}</div>
                      <div className="text-sm text-gray-500 font-medium">{job.company} • {job.location}</div>
                    </td>
                    <td className="p-5 text-gray-600 font-medium">
                      {new Date(job.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-5 text-gray-600 font-medium">
                      ${job.salary.toLocaleString()}
                    </td>
                    <td className="p-5 text-right">
                      <button onClick={() => handleDeleteJob(job._id)} className="text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors font-semibold text-sm">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'applicants' && (
        <div className="grid gap-6">
          {applicants.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl text-center border border-gray-100">
              <span className="text-4xl block mb-4">📭</span>
              <h3 className="text-xl font-bold text-gray-900">No applicants yet</h3>
              <p className="text-gray-500 mt-2">When candidates apply to your jobs, they'll appear here.</p>
            </div>
          ) : (
            applicants.map(app => (
              <div key={app._id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-md transition-shadow relative overflow-hidden">
                {app.status === 'pending' && <div className="absolute left-0 top-0 bottom-0 w-1 bg-yellow-400"></div>}
                {app.status === 'accepted' && <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-500"></div>}
                {app.status === 'rejected' && <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div>}
                
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{app.userId?.name}</h3>
                      <a href={`mailto:${app.userId?.email}`} className="text-blue-600 hover:underline text-sm font-medium">{app.userId?.email}</a>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                      ${app.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 
                        app.status === 'accepted' ? 'bg-green-100 text-green-700' : 
                        'bg-red-100 text-red-700'}`}>
                      {app.status}
                    </span>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 inline-block">
                    <span className="text-sm font-medium text-gray-500 block mb-1">Applied For:</span>
                    <div className="font-bold text-gray-800">{app.jobId?.title} <span className="text-gray-500 font-normal">at {app.jobId?.company}</span></div>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto shrink-0">
                  {app.status !== 'accepted' && (
                    <button
                      onClick={() => handleUpdateStatus(app._id, 'accepted')}
                      className="flex-1 md:flex-none border-2 border-green-500 text-green-600 hover:bg-green-500 hover:text-white font-bold py-2 px-6 rounded-xl transition-colors"
                    >
                      Accept Candidate
                    </button>
                  )}
                  {app.status !== 'rejected' && (
                    <button
                      onClick={() => handleUpdateStatus(app._id, 'rejected')}
                      className="flex-1 md:flex-none border-2 border-red-500 text-red-600 hover:bg-red-500 hover:text-white font-bold py-2 px-6 rounded-xl transition-colors"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default RecruiterDashboard;
