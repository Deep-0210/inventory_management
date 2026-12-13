import { useState } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { VscEyeClosed, VscEye } from 'react-icons/vsc';
import { DialogHeader, DialogBody } from '@material-tailwind/react';
import ThemedDialog from '../common/ThemedDialog';
import ThemeToggle from '../common/ThemeToggle';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { useToast } from '../../hooks/useToast';
import { postRequest } from '../../Service/Service';
import RegisterUserData from '../UserRegistration/RegisterUserData';

interface SignUpProps {
    open: boolean;
    onClose: () => void;
}

export default function SignUp({ open, onClose }: SignUpProps) {
    const { showError } = useToast();
    const [showPassword, setShowPassword] = useState(false);
    const [registration, setRegistration] = useState<{ email: string; password: string }>();

    const { values, errors, handleBlur, handleChange, handleSubmit, touched, resetForm, isSubmitting } =
        useFormik({
            initialValues: { userEmail: '', userPassword: '' },
            validationSchema: yup.object({
                userEmail: yup.string().trim().email('Enter a valid email').required('Email is required'),
                userPassword: yup.string().required('Password is required')
                    .min(6, 'Use at least six characters')
                    .matches(/[a-z]/, 'Include a lowercase letter')
                    .matches(/[A-Z]/, 'Include an uppercase letter')
                    .matches(/\d/, 'Include a number')
                    .matches(/[^\w]/, 'Include a special character'),
            }),
            onSubmit: async ({ userEmail, userPassword }) => {
                const email = userEmail.trim();
                try {
                    const response = await postRequest(API_ENDPOINTS.CHECK_USER_EXIST, { email });
                    if (!response.ok || response.message !== 'New User') {
                        showError(response.message || 'Could not check this email');
                        return;
                    }

                    setRegistration({ email, password: userPassword });
                    resetForm();
                    setShowPassword(false);
                    onClose();
                } catch {
                    showError('Could not reach the inventory API');
                }
            },
        });

    const handleClose = () => {
        if (isSubmitting) return;
        resetForm();
        setShowPassword(false);
        onClose();
    };

    const togglePasswordVisibility = () => setShowPassword((previous) => !previous);

    return (
        <>
            <ThemedDialog
                placeholder="mainModal"
                open={open}
                handler={handleClose}
                className="theme-account-dialog"
            >
                <DialogHeader placeholder="title" className="theme-account-heading">
                    <span>Create new user</span>
                    <ThemeToggle />
                </DialogHeader>
                <DialogBody placeholder="body" className="theme-account-body">
                    <form onSubmit={handleSubmit} noValidate>
                        <p className="theme-account-message text-sm mb-4">
                            Enter the new vendor’s email address and an initial password.
                        </p>

                        <div className="theme-account-box space-y-4">
                            {/* Email input */}
                            <div>
                                <label
                                    htmlFor="userEmailSignUp"
                                    className="block font-semibold text-sm mb-1.5"
                                >
                                    Email address
                                </label>
                                <input
                                    type="email"
                                    name="userEmail"
                                    id="userEmailSignUp"
                                    value={values.userEmail}
                                    className="theme-account-field w-full border"
                                    placeholder="name@example.com"
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    autoComplete="email"
                                />
                                {touched.userEmail && errors.userEmail && (
                                    <p role="alert" className="text-xs theme-account-error font-semibold mt-1.5">
                                        {errors.userEmail}
                                    </p>
                                )}
                            </div>

                            {/* Password input */}
                            <div>
                                <label
                                    htmlFor="userPasswordSignUp"
                                    className="block font-semibold text-sm mb-1.5"
                                >
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="userPassword"
                                        id="userPasswordSignUp"
                                        value={values.userPassword}
                                        className="theme-account-field pr-11 w-full border"
                                        placeholder="Enter password"
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        autoComplete="new-password"
                                    />
                                    <button
                                        type="button"
                                        onClick={togglePasswordVisibility}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded theme-account-reveal"
                                    >
                                        {showPassword ? <VscEye size={18} /> : <VscEyeClosed size={18} />}
                                    </button>
                                </div>
                                {touched.userPassword && errors.userPassword && (
                                    <p role="alert" className="text-xs theme-account-error font-semibold mt-1.5">
                                        {errors.userPassword}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="theme-account-actions">
                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={isSubmitting}
                                className="theme-account-cancel"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="theme-account-submit"
                            >
                                {isSubmitting ? 'Checking…' : 'Continue'}
                            </button>
                        </div>
                    </form>
                </DialogBody>
            </ThemedDialog>

            {registration && (
                <RegisterUserData registration={registration} open onClose={() => setRegistration(undefined)} />
            )}
        </>
    );
}
