import joi from 'joi';
import { USER_ROLES } from '../types/user.types';

export const validateRegisterUser = (data: object) => {
    const validateUserData = joi.object({
        email: joi.string().required().email(),
        firstName: joi.string().trim().max(80).required(),
        lastName: joi.string().trim().max(80).required(),
        role: joi.string().valid(...USER_ROLES).required(),
        country: joi.string().required(),
        city: joi.string().required(),
    });

    return validateUserData.validate(data);
};

export default validateRegisterUser;
