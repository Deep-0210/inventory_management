import { useState } from 'react';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { DialogHeader, DialogBody } from '@material-tailwind/react';
import ThemedDialog from '../common/ThemedDialog';
import ThemeToggle from '../common/ThemeToggle';
import address from './Address.json';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { USER_ROLES } from '../../constants/roles';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { patchRequest, postRequest } from '../../Service/Service';
import { LogInUserData, VendorRegistration } from '../../Types/Types';
import CheckOTP from '../CheckOTP/CheckOTP';

interface RegisterUserDataProps {
    targetUser?: LogInUserData;
    registration?: Pick<VendorRegistration, 'email' | 'password'>;
    open: boolean;
    onClose: () => void;
    onSaved?: () => void;
}

const profileSchema = yup.object({
    firstName: yup.string().trim().max(80).required('First name is required'),
    lastName: yup.string().trim().max(80).required('Last name is required'),
    vendorRole: yup.string().required('Select a role').oneOf(Object.values(USER_ROLES), 'Select a role'),
    userCountry: yup.string().required('Select a country').notOneOf(['def'], 'Select a country'),
    userCity: yup.string().required('Select a city').notOneOf(['def'], 'Select a city'),
});

export default function RegisterUserData({ targetUser, registration, open, onClose, onSaved }: RegisterUserDataProps) {
    const { user, isSuperVendor, isPrivileged } = useAuth();
    const { showError } = useToast();
    const [pendingRegistration, setPendingRegistration] = useState<VendorRegistration>();
    const isEditMode = Boolean(targetUser);
    const isEditingSelf = Boolean(targetUser?._id && user?._id === targetUser._id);

    const {
        values, touched, errors, handleBlur, handleSubmit, handleChange, setFieldValue, resetForm, isSubmitting,
    } = useFormik({
        enableReinitialize: true,
        initialValues: {
            email: targetUser?.email ?? registration?.email ?? '',
            firstName: targetUser?.firstName ?? '',
            lastName: targetUser?.lastName ?? '',
            vendorRole: targetUser?.role ?? 'def',
            userCountry: targetUser?.country ?? 'def',
            userCity: targetUser?.city ?? 'def',
        },
        validationSchema: profileSchema,
        onSubmit: async (values) => {
            const profile = {
                firstName: values.firstName.trim(),
                lastName: values.lastName.trim(),
                role: values.vendorRole,
                country: values.userCountry,
                city: values.userCity,
            };

            try {
                if (targetUser) {
                    const endpoint = isEditingSelf ? API_ENDPOINTS.CURRENT_USER
                        : targetUser._id && API_ENDPOINTS.USER(targetUser._id);
                    if (!endpoint) {
                        showError('Could not identify this user');
                        return;
                    }
                    const response = await patchRequest(endpoint, profile);
                    if (response.ok) onSaved?.();
                    else showError(response.message || 'Could not edit this profile');
                } else if (registration) {
                    const response = await postRequest(API_ENDPOINTS.REGISTER_USER_OTP, {
                        email: registration.email, ...profile,
                    });
                    if (response.ok) setPendingRegistration({ ...registration, ...profile });
                    else showError(response.message || 'Could not send the registration code');
                }
            } catch {
                showError('Could not reach the inventory API');
            }
        },
    });

    const showSuperVendorRoleHint = isSuperVendor && !isEditingSelf && values.vendorRole === USER_ROLES.SUPER_VENDOR;
    const country = address.Country.find(({ CountryName }) => CountryName === values.userCountry);
    const cityData = country ? address.Cities.filter(({ CountryID }) => String(CountryID) === String(country.CountryID)) : [];

    const handleClose = () => {
        if (isSubmitting) return;
        resetForm();
        onClose();
    };

    return (
        <>
            <ThemedDialog
                placeholder="mainModal"
                open={open && !pendingRegistration}
                handler={handleClose}
                className="theme-account-dialog"
            >
                <DialogHeader placeholder="title" className="theme-account-heading">
                    <span>{isEditMode ? 'Update user information' : 'Add user information'}</span>
                    <ThemeToggle />
                </DialogHeader>
                <DialogBody placeholder="body" className="theme-account-body">
                    <form onSubmit={handleSubmit} noValidate>
                        <div className="theme-account-box space-y-4">
                            {/* Email field (shown in edit mode) */}
                            {isEditMode && (
                                <div>
                                    <label
                                        htmlFor="regEmail"
                                        className="block font-semibold text-sm mb-1.5"
                                    >
                                        Email address
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        id="regEmail"
                                        value={values.email}
                                        className="theme-account-field w-full border"
                                        placeholder="Email"
                                        readOnly
                                    />
                                    {touched.email && errors.email && (
                                        <p role="alert" className="theme-account-error text-xs font-semibold mt-1.5">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* First & Last Name */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label
                                        htmlFor="firstName"
                                        className="block font-semibold text-sm mb-1.5"
                                    >
                                        First name
                                    </label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        id="firstName"
                                        value={values.firstName}
                                        className="theme-account-field w-full border"
                                        placeholder="First name"
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                    />
                                    {touched.firstName && errors.firstName && (
                                        <p role="alert" className="theme-account-error text-xs font-semibold mt-1.5">
                                            {errors.firstName}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="lastName"
                                        className="block font-semibold text-sm mb-1.5"
                                    >
                                        Last name
                                    </label>
                                    <input
                                        type="text"
                                        name="lastName"
                                        id="lastName"
                                        value={values.lastName}
                                        className="theme-account-field w-full border"
                                        placeholder="Last name"
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                    />
                                    {touched.lastName && errors.lastName && (
                                        <p role="alert" className="theme-account-error text-xs font-semibold mt-1.5">
                                            {errors.lastName}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Role */}
                            <div>
                                <label
                                    htmlFor="vendorRole"
                                    className="block font-semibold text-sm mb-1.5"
                                >
                                    Role
                                </label>
                                <select
                                    name="vendorRole"
                                    id="vendorRole"
                                    className="theme-account-field w-full font-semibold border"
                                    value={values.vendorRole}
                                    disabled={isEditingSelf}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    aria-describedby={showSuperVendorRoleHint ? 'super-vendor-role-hint' : undefined}
                                >
                                    <option value="def">Select vendor role</option>
                                    {isSuperVendor && (
                                        <option value={USER_ROLES.SUPER_VENDOR}>Super vendor</option>
                                    )}
                                    {isPrivileged && (
                                        <option value={USER_ROLES.ADMIN_VENDOR}>Admin vendor</option>
                                    )}
                                    <option value={USER_ROLES.VENDOR}>Vendor</option>
                                </select>
                                {showSuperVendorRoleHint && (
                                    <p id="super-vendor-role-hint" className="theme-account-message mt-1.5 text-xs">
                                        Super vendors can invite and assign any role to accounts they manage.
                                    </p>
                                )}
                                {touched.vendorRole && errors.vendorRole && (
                                    <p role="alert" className="theme-account-error text-xs font-semibold mt-1.5">
                                        {errors.vendorRole}
                                    </p>
                                )}
                            </div>

                            {/* Country & City */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label
                                        htmlFor="userCountry"
                                        className="block font-semibold text-sm mb-1.5"
                                    >
                                        Country
                                    </label>
                                    <select
                                        name="userCountry"
                                        id="userCountry"
                                        className="theme-account-field w-full font-semibold border"
                                        value={values.userCountry}
                                        onChange={(event) => {
                                            handleChange(event);
                                            void setFieldValue('userCity', 'def', false);
                                        }}
                                        onBlur={handleBlur}
                                    >
                                        <option value="def">Please select</option>
                                        {address.Country.map((c) => (
                                            <option value={c.CountryName} key={c.CountryID}>
                                                {c.CountryName}
                                            </option>
                                        ))}
                                    </select>
                                    {touched.userCountry && errors.userCountry && (
                                        <p role="alert" className="theme-account-error text-xs font-semibold mt-1.5">
                                            {errors.userCountry}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="userCity"
                                        className="block font-semibold text-sm mb-1.5"
                                    >
                                        City
                                    </label>
                                    <select
                                        name="userCity"
                                        id="userCity"
                                        className="theme-account-field w-full font-semibold border"
                                        value={values.userCity}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                    >
                                        <option value="def">Please select</option>
                                        {cityData.map((city) => (
                                            <option value={city.Name} key={city.CityID}>
                                                {city.Name}
                                            </option>
                                        ))}
                                    </select>
                                    {touched.userCity && errors.userCity && (
                                        <p role="alert" className="theme-account-error text-xs font-semibold mt-1.5">
                                            {errors.userCity}
                                        </p>
                                    )}
                                </div>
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
                                {isSubmitting
                                    ? 'Submitting…'
                                    : isEditMode
                                    ? 'Update'
                                    : 'Submit'}
                            </button>
                        </div>
                    </form>
                </DialogBody>
            </ThemedDialog>

            {pendingRegistration && <CheckOTP registerData={pendingRegistration} onClose={onClose} onVerified={onSaved} />}
        </>
    );
}
