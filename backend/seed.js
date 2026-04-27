import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Job from './models/Job.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    if(!process.env.MONGO_URI) {
       console.error("MONGO_URI not found");
       process.exit(1);
    }
    
    await mongoose.connect(process.env.MONGO_URI);
    console.log('🚀 Connected to MongoDB...');

    console.log('Generating 10 Jobseekers...');
    for (let i = 1; i <= 10; i++) {
        // Password will automatically be hashed by the User Schema pre-save hook
        const user = new User({
            name: `Candidate ${i}`,
            email: `candidate${i}@example.com`,
            password: `password@${i}`,
            role: 'user'
        });
        await user.save();
    }
    console.log('✅ 10 Jobseekers added.');

    console.log('Generating 10 Companies and 50 Jobs...');
    const jobTitles = ['Frontend Developer', 'Backend Developer', 'Full Stack Engineer', 'Data Scientist', 'DevOps Specialist'];
    const locations = ['Remote', 'New York, NY', 'San Francisco, CA', 'Austin, TX', 'London, UK'];

    for (let i = 1; i <= 10; i++) {
        const companyName = `Tech Innovators ${i}`;
        const recruiter = new User({
            name: `Hiring Manager - ${companyName}`,
            email: `recruiter${i}@example.com`,
            password: `company@${i}`,
            role: 'recruiter'
        });
        await recruiter.save();
        
        for (let j = 0; j < 5; j++) {
            const job = new Job({
                title: jobTitles[j % jobTitles.length],
                description: `We are looking for a skilled ${jobTitles[j % jobTitles.length]} to join ${companyName}. The ideal candidate will have extensive experience bridging the gap between graphical design and technical implementation. Come build the future with us!`,
                company: companyName,
                salary: 75000 + (j * 12000),
                location: locations[i % locations.length],
                createdBy: recruiter._id
            });
            await job.save();
        }
    }
    console.log('✅ 10 Companies and 50 Jobs added!');
    
    console.log('🎉 Database Seeding Complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  }
};

seedDatabase();
