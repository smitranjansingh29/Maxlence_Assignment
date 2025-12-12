import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/db.js";
import bcrypt from "bcryptjs";

class User extends Model {
  toSafeJSON() {
    const {
      id,
      name,
      email,
      role,
      avatarUrl,
      emailVerifiedAt,
      createdAt,
      updatedAt,
    } = this.get();
    return {
      id,
      name,
      email,
      role,
      avatarUrl,
      emailVerifiedAt,
      createdAt,
      updatedAt,
    };
  }
  async comparePassword(password) {
    return bcrypt.compare(password, this.password);
  }
}

User.init(
  {
    name: { type: DataTypes.STRING, allowNull: false },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password: { type: DataTypes.STRING, allowNull: true }, // null for social logins
    role: { type: DataTypes.STRING, defaultValue: "user" },
    avatarUrl: { type: DataTypes.STRING, allowNull: true },

    // email verification
    emailVerificationToken: { type: DataTypes.STRING, allowNull: true },
    emailVerificationExpires: { type: DataTypes.DATE, allowNull: true },
    emailVerifiedAt: { type: DataTypes.DATE, allowNull: true },

    // password reset
    resetPasswordToken: { type: DataTypes.STRING, allowNull: true },
    resetPasswordExpires: { type: DataTypes.DATE, allowNull: true },

    // google oauth
    googleId: { type: DataTypes.STRING, allowNull: true },
  },
  { sequelize, modelName: "User", tableName: "users" }
);

// hooks
User.addHook("beforeCreate", async (user) => {
  if (user.password) {
    user.password = await bcrypt.hash(user.password, 10);
  }
});

User.addHook("beforeUpdate", async (user) => {
  if (user.changed("password") && user.password) {
    user.password = await bcrypt.hash(user.password, 10);
  }
});

export default User;
