const Transaction = require('../models/Transaction.Model');
const User = require('../models/User.Model');

// Helper function to get date ranges
const getDateRanges = () => {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);
  const endOfYesterday = new Date(yesterday);
  endOfYesterday.setHours(23, 59, 59, 999);

  return {
    thisWeek: { $gte: startOfWeek, $lte: now },
    thisMonth: { $gte: startOfMonth, $lte: now },
    yesterday: { $gte: yesterday, $lte: endOfYesterday }
  };
};

// Helper function to get top users by earnings
const getTopUsersByEarnings = async (dateRange, roleId, limit = 3) => {
  const matchCondition = {
    'transaction_type_id': 4,
    'Transaction_status': 'Success',
    'CreateAt': dateRange
  };

  if (roleId) {
    matchCondition['Send-By-User_id'] = { $in: await getUsersByRole(roleId) };
  }

  const pipeline = [
    { $match: matchCondition },
    {
      $group: {
        _id: '$Send-By-User_id',
        totalEarning: { $sum: '$Amount' },
        transactionCount: { $sum: 1 }
      }
    },
    { $sort: { totalEarning: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: 'User_id',
        as: 'userDetails'
      }
    },
    { $unwind: '$userDetails' },
    {
      $project: {
        _id: 0,
        user_id: '$_id',
        Earning: '$totalEarning',
        userDetails: {
          User_id: '$userDetails.User_id',
          name: '$userDetails.name',
          mobile: '$userDetails.mobile',
          email: '$userDetails.email',
          role_id: '$userDetails.role_id',
          user_pic: '$userDetails.user_pic',
          level_id: '$userDetails.level_id',
          user_type_id: '$userDetails.user_type_id'
        }
      }
    }
  ];

  const results = await Transaction.aggregate(pipeline);
  
  // Format results to match the specified structure
  return results.map((user, index) => ({
    [index + 1]: {
      Earning: user.Earning,
      userDetails: user.userDetails
    }
  }));
};

// Helper function to get all users sorted by earnings
const getAllUsersByEarnings = async (dateRange, roleId) => {
  const matchCondition = {
    'transaction_type_id': 4,
    'Transaction_status': 'Success',
    'CreateAt': dateRange
  };

  if (roleId) {
    matchCondition['Send-By-User_id'] = { $in: await getUsersByRole(roleId) };
  }

  const pipeline = [
    { $match: matchCondition },
    {
      $group: {
        _id: '$Send-By-User_id',
        totalEarning: { $sum: '$Amount' },
        transactionCount: { $sum: 1 }
      }
    },
    { $sort: { totalEarning: -1 } },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: 'User_id',
        as: 'userDetails'
      }
    },
    { $unwind: '$userDetails' },
    {
      $project: {
        _id: 0,
        user_id: '$_id',
        Earning: '$totalEarning',
        userDetails: {
          User_id: '$userDetails.User_id',
          name: '$userDetails.name',
          mobile: '$userDetails.mobile',
          email: '$userDetails.email',
          role_id: '$userDetails.role_id',
          user_pic: '$userDetails.user_pic',
          level_id: '$userDetails.level_id',
          user_type_id: '$userDetails.user_type_id'
        }
      }
    }
  ];

  return await Transaction.aggregate(pipeline);
};

// Helper function to get users by role
const getUsersByRole = async (roleId) => {
  const users = await User.find({ role_id: roleId, Status: true }).select('User_id');
  return users.map(user => user.User_id);
};

// Main LeaderBoard controller
const getLeaderBoard = async (req, res) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const dateRanges = getDateRanges();

    // Define role IDs for different categories
    const roleIds = {
      topHost: 4, // Assuming role_id 4 is for hosts
      topUsers: 1, // Assuming role_id 1 is for regular users
      topAstrologers: 2, // Assuming role_id 2 is for astrologers
      campaigns: 5 // Assuming role_id 5 is for campaigns
    };

    const leaderBoard = [
      {
        TopHost: {
          ThisWeek: {
            three: await getTopUsersByEarnings(dateRanges.thisWeek, roleIds.topHost, 3),
            userList: await getAllUsersByEarnings(dateRanges.thisWeek, roleIds.topHost)
          },
          ThisMonth: {
            three: await getTopUsersByEarnings(dateRanges.thisMonth, roleIds.topHost, 3),
            userList: await getAllUsersByEarnings(dateRanges.thisMonth, roleIds.topHost)
          },
          Yesterday: {
            three: await getTopUsersByEarnings(dateRanges.yesterday, roleIds.topHost, 3),
            userList: await getAllUsersByEarnings(dateRanges.yesterday, roleIds.topHost)
          }
        }
      },
      {
        TopUsers: {
          ThisWeek: {
            three: await getTopUsersByEarnings(dateRanges.thisWeek, roleIds.topUsers, 3),
            userList: await getAllUsersByEarnings(dateRanges.thisWeek, roleIds.topUsers)
          },
          ThisMonth: {
            three: await getTopUsersByEarnings(dateRanges.thisMonth, roleIds.topUsers, 3),
            userList: await getAllUsersByEarnings(dateRanges.thisMonth, roleIds.topUsers)
          },
          Yesterday: {
            three: await getTopUsersByEarnings(dateRanges.yesterday, roleIds.topUsers, 3),
            userList: await getAllUsersByEarnings(dateRanges.yesterday, roleIds.topUsers)
          }
        }
      },
      {
        TopAstrologers: {
          ThisWeek: {
            three: await getTopUsersByEarnings(dateRanges.thisWeek, roleIds.topAstrologers, 3),
            userList: await getAllUsersByEarnings(dateRanges.thisWeek, roleIds.topAstrologers)
          },
          ThisMonth: {
            three: await getTopUsersByEarnings(dateRanges.thisMonth, roleIds.topAstrologers, 3),
            userList: await getAllUsersByEarnings(dateRanges.thisMonth, roleIds.topAstrologers)
          },
          Yesterday: {
            three: await getTopUsersByEarnings(dateRanges.yesterday, roleIds.topAstrologers, 3),
            userList: await getAllUsersByEarnings(dateRanges.yesterday, roleIds.topAstrologers)
          }
        }
      },
      {
        Campaigns: {
          ThisWeek: {
            three: await getTopUsersByEarnings(dateRanges.thisWeek, roleIds.campaigns, 3),
            userList: await getAllUsersByEarnings(dateRanges.thisWeek, roleIds.campaigns)
          },
          ThisMonth: {
            three: await getTopUsersByEarnings(dateRanges.thisMonth, roleIds.campaigns, 3),
            userList: await getAllUsersByEarnings(dateRanges.thisMonth, roleIds.campaigns)
          },
          Yesterday: {
            three: await getTopUsersByEarnings(dateRanges.yesterday, roleIds.campaigns, 3),
            userList: await getAllUsersByEarnings(dateRanges.yesterday, roleIds.campaigns)
          }
        }
      }
    ];

    res.status(200).json({
      success: true,
      message: 'LeaderBoard data retrieved successfully',
      data: leaderBoard
    });

  } catch (error) {
    console.error('LeaderBoard error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  getLeaderBoard
};
