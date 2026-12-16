import { useFormik } from 'formik';
import * as yup from 'yup';
import { DialogHeader, DialogBody } from '@material-tailwind/react';
import ThemedDialog from '../common/ThemedDialog';
import ThemeToggle from '../common/ThemeToggle';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { useToast } from '../../hooks/useToast';
import { postRequest } from '../../Service/Service';
import { VendorRegistration } from '../../Types/Types';

interface CheckOTPProps {
  registerData: VendorRegistration;
  onClose: () => void;
  onVerified?: () => void;
}

export default function CheckOTP({ registerData, onClose, onVerified }: CheckOTPProps) {
  const { showError, showSuccess } = useToast();
  const { email, ...profile } = registerData;
  const { values, errors, handleChange, handleBlur, handleSubmit, touched, isSubmitting } = useFormik({
    initialValues: { OTP: '' },
    validationSchema: yup.object({
      OTP: yup.string().required('Enter the code').matches(/^\d{6}$/, 'Enter a six-digit code'),
    }),
    onSubmit: async ({ OTP }, helpers) => {
      try {
        const response = await postRequest(API_ENDPOINTS.CHECK_REGISTER_OTP, {
          ...profile, userEmail: email, otp: OTP,
        });
        if (!response.ok) {
          helpers.setFieldError('OTP', response.message || 'Could not verify the code');
          return;
        }

        showSuccess('Vendor account created');
        onVerified?.();
        onClose();
      } catch {
        showError('Could not reach the inventory API');
      }
    },
  });

  const handleClose = () => {
    if (!isSubmitting) onClose();
  };

  return (
    <>
      <ThemedDialog
        placeholder="mainModal"
        open={true}
        handler={handleClose}
        className="theme-account-dialog"
      >
        <DialogHeader placeholder="title" className="theme-account-heading">
          <span>Verify email code</span>
          <ThemeToggle />
        </DialogHeader>
        <DialogBody placeholder="body" className="theme-account-body">
          <form onSubmit={handleSubmit} noValidate>
            <p className="theme-account-message text-sm mb-4">
              We sent a six-digit registration code to{' '}
              <strong className="theme-account-link">{email}</strong>.
            </p>
            <div className="theme-account-box">
              <label htmlFor="otp" className="block font-semibold text-sm mb-1.5">
                Six-digit code
              </label>
              <input
                type="text"
                name="OTP"
                value={values.OTP}
                id="otp"
                autoComplete="one-time-code"
                inputMode="numeric"
                className="theme-account-field w-full border text-center tracking-widest text-lg"
                placeholder="123456"
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={6}
              />
              {touched.OTP && errors.OTP && (
                <p role="alert" className="theme-account-error text-xs font-semibold mt-1.5">
                  {errors.OTP}
                </p>
              )}
            </div>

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
                {isSubmitting ? 'Verifying…' : 'Submit'}
              </button>
            </div>
          </form>
        </DialogBody>
      </ThemedDialog>

    </>
  );
}
