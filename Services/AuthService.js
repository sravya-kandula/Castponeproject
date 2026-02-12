import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { userTypeModel } from "../Models/UserModel.js";

// register function (UNCHANGED)
export const register = async (userObj) => {
    // create document
    const userDoc = new userTypeModel(userObj);

    // validate for empty spaces
    await userDoc.validate();

    // hash and replace plain password
    userDoc.password = await bcrypt.hash(userDoc.password, 10);

    // save
    const created = await userDoc.save();

    // convert document to object to remove password
    const newUserObj = created.toObject();

    // remove password
    delete newUserObj.password;

    // return user obj without password
    return newUserObj;
};

// authenticate function (COMPLETED)
export const authenticate = async ({ email, password, }) => {
    // check user with email and role
    const user = await userTypeModel.findOne({ email, role });
    if (!user) {
        const err = new Error("Invalid email");
        err.status = 401;
        throw err;
    }

    // compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        const err = new Error("Invalid password");
        err.status = 401;
        throw err;
    }

    // generate token
    const token = jwt.sign(
        {
            userId: user._id,
            role: user.role,
            email: user.email
        },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    // return token and user info
    return {
        token,
        user: {
            userId: user._id,
            email: user.email,
            role: user.role
        }
    }
}