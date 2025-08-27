const Role = require('../models/Role.Model');
const Level = require('../models/Level.Model');
const User_type = require('../models/User_type.Model');
const User_Moods = require('../models/User_Moods.Model');
const Country = require('../models/Country.Model');
const State = require('../models/State.Model');
const City = require('../models/City.Model');
const User = require('../models/User.Model');

const populateUserRelations = async (user) => {
  const userObj = user.toObject ? user.toObject() : user;
  
  // Fetch role data
  const role = await Role.findOne({ role_id: user.role_id });
  userObj.role = role ? { name: role.name } : null;
  
  // Fetch level data
  const level = await Level.findOne({ level_id: user.level_id });
  userObj.level = level ? { name: level.name } : null;
  
  // Fetch user type data
  const userType = await User_type.findOne({ User_type_id: user.user_type_id });
  userObj.user_type = userType ? { name: userType.name } : null;
  
  // Fetch user moods data
  const userMoods = await User_Moods.findOne({ User_Moods_id: user.User_Moods_id });
  userObj.user_moods = userMoods ? { title: userMoods.title, emozi: userMoods.emozi } : null;
  
  // Fetch location data
  const country = await Country.findOne({ country_id: user.country_id });
  const state = await State.findOne({ state_id: user.state_id });
  const city = await City.findOne({ city_id: user.city_id });
  
  userObj.country = country ? { name: country.name, country_id: country.country_id } : null;
  userObj.state = state ? { name: state.name, state_id: state.state_id } : null;
  userObj.city = city ? { name: city.name, city_id: city.city_id } : null;
  
  // Fetch CreateBy user data
  if (user.CreateBy) {
    const createByUser = await User.findOne({ User_id: user.CreateBy });
    userObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }
  
  // Fetch UpdatedBy user data
  if (user.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: user.UpdatedBy });
    userObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }
  
  return userObj;
};

module.exports = { populateUserRelations };
