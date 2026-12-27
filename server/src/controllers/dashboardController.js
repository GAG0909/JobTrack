import JobApplication, { APPLICATION_STATUSES } from '../models/JobApplication.js'

export const getDashboardStats = async (req, res) => {
  const now = new Date()
  const userFilter = { userId: req.user._id }
  const [total, groupedStatuses, upcomingInterviews] = await Promise.all([
    JobApplication.countDocuments(userFilter),
    JobApplication.aggregate([
      { $match: userFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    JobApplication.countDocuments({
      ...userFilter,
      interviewDate: { $gte: now },
      status: 'Interview',
    }),
  ])

  const countsByStatus = Object.fromEntries(
    APPLICATION_STATUSES.map((status) => [status, 0]),
  )
  for (const item of groupedStatuses) countsByStatus[item._id] = item.count

  return res.status(200).json({
    total,
    countsByStatus,
    upcomingInterviews,
  })
}