import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Dashboard = () => {
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('applications');
  
  // Profile state
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [resumeLink, setResumeLink] = useState('');
  const [profileMessage, setProfileMessage] = useState(null);

  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [appsRes, savedJobsRes, profileRes] = await Promise.all([
          api.get('/applications/myapplications'),
          api.get('/users/saved-jobs'),
          api.get('/users/profile')
        ]);
        setApplications(appsRes.data);
        setSavedJobs(savedJobsRes.data);
        
        setProfileName(profileRes.data.name);
        setProfileEmail(profileRes.data.email);
        setResumeLink(profileRes.data.resumeLink || '');
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileMessage(null);
    try {
        await api.put('/users/profile', { name: profileName, email: profileEmail, resumeLink: resumeLink });
        setProfileMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch(error) {
        setProfileMessage({ type: 'error', text: error.response?.data?.message || 'Error updating profile' });
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Profile Header Card */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 p-8 rounded-3xl shadow-xl text-white flex flex-col md:flex-row items-center md:justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white opacity-5 blur-3xl"></div>
        <div className="flex items-center gap-6 z-10 w-full">
          <div className="w-24 h-24 rounded-full bg-white text-blue-700 flex items-center justify-center text-4xl font-extrabold shadow-inner border-4 border-white/20">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-4xl font-bold mb-1">{user?.name}</h1>
            <p className="text-blue-100 flex items-center gap-2 font-medium">
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
               {user?.email}
            </p>
            <div className="mt-3 inline-flex items-center bg-blue-900/50 rounded-lg px-3 py-1 border border-blue-400/30">
               <span className="w-2 h-2 rounded-full bg-green-400 mr-2 pulse-dot"></span>
               <span className="text-sm font-semibold tracking-wide text-blue-50">Active Jobseeker</span>
            </div>
          </div>
        </div>
        <div className="w-full md:w-auto bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 z-10 text-center shrink-0">
           <div className="text-4xl font-bold">{applications.length}</div>
           <div className="text-sm font-medium text-blue-100 mt-1 uppercase tracking-wide">Jobs Applied</div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Sidebar Settings (Visual Dummy for completeness) */}
        <div className="md:col-span-1 space-y-4">
           <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
             <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Profile Actions</h3>
             <ul className="space-y-2">
                <li><button onClick={() => setActiveTab('applications')} className={`w-full text-left font-medium rounded-xl px-4 py-3 transition-colors ${activeTab === 'applications' ? 'text-blue-700 bg-blue-50' : 'text-gray-600 hover:bg-gray-50'}`}>My Applications</button></li>
                <li><button onClick={() => setActiveTab('resume')} className={`w-full text-left font-medium rounded-xl px-4 py-3 transition-colors ${activeTab === 'resume' ? 'text-blue-700 bg-blue-50' : 'text-gray-600 hover:bg-gray-50'}`}>Update Resume</button></li>
                <li><button onClick={() => setActiveTab('saved_jobs')} className={`w-full text-left font-medium rounded-xl px-4 py-3 transition-colors ${activeTab === 'saved_jobs' ? 'text-blue-700 bg-blue-50' : 'text-gray-600 hover:bg-gray-50'}`}>Saved Jobs</button></li>
                <li><button onClick={() => setActiveTab('settings')} className={`w-full text-left font-medium rounded-xl px-4 py-3 transition-colors ${activeTab === 'settings' ? 'text-blue-700 bg-blue-50' : 'text-gray-600 hover:bg-gray-50'}`}>Account Settings</button></li>
             </ul>
           </div>
        </div>

        {/* Dynamic Display Area */}
        <div className="md:col-span-2 space-y-6">
          
          {activeTab === 'applications' && (
            <>
              <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                  Application Tracking
                </h2>
              </div>
              
              {applications.length === 0 ? (
                <div className="bg-white border text-center border-gray-200 rounded-3xl p-12 shadow-sm">
                  <div className="mx-auto w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-gray-400">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">No applications yet</h3>
                  <p className="text-gray-500 mb-6">You haven't applied to any jobs yet. Start exploring!</p>
                  <Link to="/" className="inline-block bg-blue-600 text-white font-medium px-6 py-2.5 rounded-full hover:bg-blue-700 transition-colors">
                    Find Jobs
                  </Link>
                </div>
              ) : (
                <div className="grid gap-4">
                  {applications.map((app) => (
                    <div key={app._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md transition-shadow">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-gray-900">
                            <Link to={`/jobs/${app.jobId?._id}`} className="hover:text-blue-600 hover:underline">
                              {app.jobId?.title || 'Unknown Job'}
                            </Link>
                          </h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(app.status)}`}>
                            {app.status}
                          </span>
                        </div>
                        <div className="text-gray-500 text-sm flex gap-4">
                          <span>{app.jobId?.company || 'Unknown Company'}</span>
                          <span>•</span>
                          <span>Applied on {new Date(app.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === 'resume' && (
            <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm animate-fade-in">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path></svg>
                 My Resume Link
              </h2>
              {profileMessage && (
                  <div className={`mb-6 p-4 rounded-xl text-sm font-medium ${profileMessage.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {profileMessage.text}
                  </div>
              )}
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                 <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Google Drive / Hosted Link</label>
                    <input 
                      type="url" 
                      placeholder="https://drive.google.com/file/d/..." 
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all"
                      value={resumeLink}
                      onChange={(e) => setResumeLink(e.target.value)}
                    />
                    <p className="text-sm text-gray-500 mt-2">Ensure the link visibility is set to "Anyone with the link can view".</p>
                 </div>
                 <button type="submit" className="bg-indigo-600 text-white font-bold py-3 px-6 rounded-xl hover:bg-indigo-700 transition-colors">
                    Save Resume
                 </button>
              </form>
            </div>
          )}

          {activeTab === 'saved_jobs' && (
            <div className="space-y-4 animate-fade-in">
                <h2 className="text-xl font-bold text-gray-800 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-2">
                   <svg className="w-6 h-6 text-red-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd"></path></svg>
                   Saved Jobs
                </h2>
                {savedJobs.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-2xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 font-medium">You haven't saved any jobs yet.</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                     {savedJobs.map(job => (
                        <div key={job._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                           <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{job.title}</h3>
                           <p className="text-gray-500 font-medium">{job.company} • {job.location}</p>
                           <Link to={`/jobs/${job._id}`} className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:underline">View Job &rarr;</Link>
                        </div>
                     ))}
                  </div>
                )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm animate-fade-in">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                 Account Information
              </h2>
              {profileMessage && (
                  <div className={`mb-6 p-4 rounded-xl text-sm font-medium ${profileMessage.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {profileMessage.text}
                  </div>
              )}
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                 <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Display Name</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-gray-600 outline-none transition-all"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                    <input 
                      type="email" 
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-gray-600 outline-none transition-all"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                    />
                 </div>
                 <button type="submit" className="bg-gray-800 text-white font-bold py-3 px-6 rounded-xl hover:bg-gray-900 transition-colors">
                    Update Details
                 </button>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
