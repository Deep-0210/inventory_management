import type { Request } from 'express';
import {
    checkForgetPasswordOtpService,
    checkRegistrationOtpService,
    checkUserExistService,
    deleteUserDataService,
    generateForgetPasswordOtpService,
    getLoginUserDataService,
    registrationOtpService,
    updateUserDataService,
    updateUserPasswordService,
    userLoginService,
} from '../services/user.service';
import { handleAuthenticatedRequest, handleRequest } from '../Utils/responseHandler';

export const checkUserExist = handleRequest((req) => checkUserExistService(req.body?.email));

export const userLogIn = handleRequest((req) =>
    userLoginService({ email: req.body?.email, password: req.body?.password })
);

export const generateForgetPasswordOTP = handleRequest((req) =>
    generateForgetPasswordOtpService(req.body?.email)
);

export const checkForgetPasswordOtp = handleRequest((req) =>
    checkForgetPasswordOtpService({ email: req.body?.email, otp: req.body?.otp })
);

export const updateUserPassword = handleRequest((req) => {
    const { email, password, otp } = req.body ?? {};
    return updateUserPasswordService({ email, password, otp });
});

export const logInUserData = handleAuthenticatedRequest((_req, email) => getLoginUserDataService(email));

export const registrationOtp = handleAuthenticatedRequest((req, issuerEmail) => {
    const { email, firstName, lastName, country, role, city } = req.body ?? {};
    return registrationOtpService(issuerEmail, { email, firstName, lastName, country, role, city });
});

export const checkRegistrationOtp = handleAuthenticatedRequest((req, email) => {
    const { firstName, lastName, country, role, city, otp, password, userEmail } = req.body ?? {};
    return checkRegistrationOtpService({
        email, firstName, lastName, country, role, city, otp, password, userEmail,
    });
});

function updateProfile(req: Request, email: string, id?: string) {
    const { firstName, lastName, country, role, city } = req.body ?? {};
    return updateUserDataService(email, id, { firstName, lastName, country, role, city });
}

export const updateCurrentUser = handleAuthenticatedRequest((req, email) => updateProfile(req, email));

export const updateUserData = handleAuthenticatedRequest((req, email) =>
    updateProfile(req, email, req.params.userId)
);

export const deleteUserData = handleAuthenticatedRequest((req, email) =>
    deleteUserDataService({ email, id: req.params.userId })
);
