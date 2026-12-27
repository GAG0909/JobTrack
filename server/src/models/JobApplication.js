import mongoose from 'mongoose'

export const JOB_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract']
export const APPLICATION_STATUSES = [
  'Applied',
  'Interview',
  'Offer',
  'Selected',
  'Rejected',
]

const jobApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company is required.'],
      trim: true,
      maxlength: [120, 'Company cannot exceed 120 characters.'],
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required.'],
      trim: true,
      maxlength: [120, 'Job title cannot exceed 120 characters.'],
    },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    jobType: { type: String, enum: JOB_TYPES, required: true },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Applied',
      required: true,
    },
    applicationDate: { type: Date, default: Date.now, required: true },
    interviewDate: { type: Date, default: null },
    jobLink: { type: String, trim: true, maxlength: 2048, default: '' },
    notes: { type: String, trim: true, maxlength: 5000, default: '' },
  },
  { timestamps: true },
)

jobApplicationSchema.index({ userId: 1, applicationDate: -1 })

const JobApplication = mongoose.model('JobApplication', jobApplicationSchema)

export default JobApplication