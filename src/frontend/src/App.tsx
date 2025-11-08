import React, { useState, useEffect } from 'react';
import './App.css';

interface Job {
  jobId: string;
  fileName: string;
  status: string;
  timestamp: string;
}

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://your-api-gateway-url.amazonaws.com/prod';

function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/jobs`);
      const data = await response.json();
      setJobs(data.jobs || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.name.endsWith('.parquet')) {
        setSelectedFile(file);
        setMessage('');
      } else {
        setMessage('Please select a .parquet file');
        setSelectedFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setMessage('Uploading file...');

    try {
      // Get upload URL
      const response = await fetch(`${API_BASE_URL}/api/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: selectedFile.name })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      // Upload file to S3
      const uploadResponse = await fetch(data.uploadUrl, {
        method: 'PUT',
        body: selectedFile,
        headers: { 'Content-Type': 'application/octet-stream' }
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file to S3');
      }

      setMessage(`File uploaded successfully! Job ID: ${data.jobId}`);
      setSelectedFile(null);
      fetchJobs();
    } catch (error) {
      setMessage(`Upload failed: ${error}`);
    } finally {
      setUploading(false);
    }
  };

  const startETLJob = async (jobId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId })
      });

      const data = await response.json();
      
      if (response.ok) {
        setMessage(`ETL job started for Job ID: ${jobId}`);
        fetchJobs();
      } else {
        setMessage(`Failed to start ETL job: ${data.error}`);
      }
    } catch (error) {
      setMessage(`Error starting ETL job: ${error}`);
    }
  };

  const downloadResult = async (jobId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/download/${jobId}`);
      const data = await response.json();
      
      if (response.ok) {
        window.open(data.downloadUrl, '_blank');
      } else {
        setMessage(`Download failed: ${data.error}`);
      }
    } catch (error) {
      setMessage(`Error downloading file: ${error}`);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>ETL Pipeline Dashboard</h1>
        
        <div className="upload-section">
          <h2>Upload Parquet File</h2>
          <input
            type="file"
            accept=".parquet"
            onChange={handleFileSelect}
            disabled={uploading}
          />
          {selectedFile && (
            <div>
              <p>Selected: {selectedFile.name}</p>
              <button onClick={handleUpload} disabled={uploading}>
                {uploading ? 'Uploading...' : 'Upload File'}
              </button>
            </div>
          )}
        </div>

        {message && (
          <div className={`message ${message.includes('failed') || message.includes('Error') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}

        <div className="jobs-section">
          <h2>ETL Jobs</h2>
          <button onClick={fetchJobs}>Refresh Jobs</button>
          
          {jobs.length === 0 ? (
            <p>No jobs found</p>
          ) : (
            <div className="jobs-list">
              {jobs.map((job) => (
                <div key={job.jobId} className="job-card">
                  <h3>{job.fileName}</h3>
                  <p><strong>Job ID:</strong> {job.jobId}</p>
                  <p><strong>Status:</strong> <span className={`status ${job.status.toLowerCase()}`}>{job.status}</span></p>
                  <p><strong>Uploaded:</strong> {new Date(job.timestamp).toLocaleString()}</p>
                  
                  <div className="job-actions">
                    {job.status === 'PENDING' && (
                      <button onClick={() => startETLJob(job.jobId)}>
                        Start ETL Job
                      </button>
                    )}
                    {job.status === 'COMPLETED' && (
                      <button onClick={() => downloadResult(job.jobId)}>
                        Download JSON
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </header>
    </div>
  );
}

export default App;
