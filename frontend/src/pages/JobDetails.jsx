import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const JobDetails = () => {
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applyMessage, setApplyMessage] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const { user } = useContext(AuthContext);

  // Get job ID from URL path
  const jobId = window.location.pathname.split('/').pop();

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const { data } = await api.get(`/jobs/${jobId}`);
        setJob(data);
        
        // If logged in, check if job is saved
        if (user) {
            const profileRes = await api.get('/users/profile');
            setIsSaved(profileRes.data.savedJobs?.includes(jobId));
        }
      } catch (error) {
        console.error('Error fetching job details:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchJobDetails();
  }, [jobId]);

  const handleApply = async () => {
    setApplying(true);
    setApplyMessage(null);
    try {
      await api.post(`/applications/${jobId}`);
      setApplyMessage({ type: 'success', text: 'Application submitted successfully!' });
    } catch (error) {
      setApplyMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to apply' 
      });
    } finally {
      setApplying(false);
    }
  };

  const handleSaveJob = async () => {
    if(!user) return alert('Please login to save jobs!');
    try {
        const { data } = await api.post(`/users/saved-jobs/${jobId}`);
        setIsSaved(data.saved);
    } catch(err) {
        console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
        <p className="text-gray-500 text-lg">Job not found.</p>
        <Link to="/" className="text-blue-600 hover:underline mt-4 inline-block">Return Home</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Link to="/" className="inline-flex items-center text-gray-500 hover:text-blue-600 transition-colors font-medium">
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        Back to Jobs
      </Link>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-8 md:p-12 border-b border-gray-100">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl bg-white shadow-sm text-blue-600 flex justify-center items-center font-bold text-2xl uppercase border border-blue-100">
                  {job.company.charAt(0)}
                </div>
                <div>
                  <h1 className="text-3xl font-extrabold text-gray-900 mb-1">{job.title}</h1>
                  <p className="text-lg text-gray-600 font-medium">{job.company}</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-4 mt-6">
                <div className="flex items-center text-gray-600 bg-white px-4 py-2 rounded-full border border-gray-200 text-sm font-medium shadow-sm">
                  <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                  {job.location}
                </div>
                <div className="flex items-center text-gray-600 bg-white px-4 py-2 rounded-full border border-gray-200 text-sm font-medium shadow-sm">
                  <svg className="w-4 h-4 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  ${job.salary.toLocaleString()} / year
                </div>
                <div className="flex items-center text-gray-600 bg-white px-4 py-2 rounded-full border border-gray-200 text-sm font-medium shadow-sm">
                   <svg className="w-4 h-4 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                   Posted {new Date(job.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>

            <div className="w-full md:w-auto flex flex-col gap-3 shrink-0">
              <div className="flex gap-3">
                 <button
                   onClick={handleApply}
                   disabled={applying}
                   className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg shadow-blue-200 disabled:opacity-70 flex items-center justify-center transform hover:-translate-y-0.5"
                 >
                   {applying ? 'Applying...' : 'Apply Now'}
                 </button>
                 <button
                    onClick={handleSaveJob}
                    className={`p-3 rounded-xl border-2 flex items-center justify-center transition-all ${isSaved ? 'bg-red-50 border-red-200 text-red-500' : 'bg-white border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50'}`}
                 >
                    <svg className="w-6 h-6" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
                 </button>
              </div>
            </div>
          </div>
          
          {applyMessage && (
            <div className={`mt-6 p-4 rounded-xl text-sm font-medium flex items-center ${applyMessage.type === 'success' ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-red-100 text-red-800 border border-red-200'}`}>
              <span className="mr-2">{applyMessage.type === 'success' ? '✓' : '⚠'}</span>
              {applyMessage.text}
            </div>
          )}
        </div>

        <div className="p-8 md:p-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <span className="w-2 h-8 bg-blue-600 rounded-full mr-3 block"></span>
            Job Description
          </h2>
          <div className="prose prose-blue max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap text-lg">
            {job.description}
          </div>
          
          <div className="mt-12 pt-8 border-t border-gray-100 flex items-center justify-between">
             <div className="text-sm font-medium text-gray-500">
               Job ID: <span className="text-gray-800 uppercase">{job._id.substring(0, 8)}</span>
             </div>
             <div className="text-sm font-medium text-gray-500">
               Created by: <a href={`mailto:${job.createdBy?.email}`} className="text-blue-600 hover:underline">{job.createdBy?.name || 'Recruiter'}</a>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;
