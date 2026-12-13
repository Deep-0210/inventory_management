import { useState } from 'react';
import { useFormik } from 'formik';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { APP_ROUTES } from '../../constants/routes';
import { useToast } from '../../hooks/useToast';
import { postRequest } from '../../Service/Service';
import AccountLayout from '../layout/AccountLayout';

type Step = 'EMAIL' | 'OTP' | 'NEW_PASSWORD';

const networkError = 'Could not reach the account service. Check your connection and try again.';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { showSuccess } = useToast();
  const [currentStep, setCurrentStep] = useState<Step>('EMAIL');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmedEmail, setConfirmedEmail] = useState('');
  const [error, setError] = useState('');

  const emailForm = useFormik({
    initialValues: { userEmail: '' },
    validationSchema: yup.object({
      userEmail: yup.string().trim().email('Enter a valid email address').required('Enter your email address'),
    }),
    onSubmit: async ({ userEmail }) => {
      const email = userEmail.trim();
      setError('');
      try {
        const response = await postRequest(API_ENDPOINTS.GENERATE_FORGOT_PASSWORD_OTP, { email });
        if (!response.ok) {
          setError(response.message || 'Could not request a code. Please try again.');
          return;
        }

        setConfirmedEmail(email);
        otpForm.resetForm();
        setCurrentStep('OTP');
      } catch {
        setError(networkError);
      }
    },
  });

  const otpForm = useFormik({
    initialValues: { otp: '' },
    validationSchema: yup.object({
      otp: yup.string().required('Enter your code').matches(/^\d{6}$/, 'Enter a six-digit code'),
    }),
    onSubmit: async ({ otp }) => {
      setError('');
      try {
        const response = await postRequest(API_ENDPOINTS.CHECK_FORGOT_PASSWORD_OTP, {
          email: confirmedEmail,
          otp,
        });
        if (!response.ok || response.message !== 'Correct OTP') {
          setError(response.message || 'Could not verify the code. Please try again.');
          return;
        }

        setCurrentStep('NEW_PASSWORD');
      } catch {
        setError(networkError);
      }
    },
  });

  const passwordForm = useFormik({
    initialValues: { userPassword: '' },
    validationSchema: yup.object({
      userPassword: yup.string().required('Enter a new password')
        .min(6, 'Use at least six characters')
        .matches(/[a-z]/, 'Include a lowercase letter')
        .matches(/[A-Z]/, 'Include an uppercase letter')
        .matches(/\d/, 'Include a number')
        .matches(/[^\w]/, 'Include a special character'),
    }),
    onSubmit: async ({ userPassword }) => {
      setError('');
      try {
        const response = await postRequest(API_ENDPOINTS.UPDATE_PASSWORD, {
          email: confirmedEmail,
          password: userPassword,
          otp: otpForm.values.otp,
        });
        if (!response.ok) {
          setError(response.message || 'Could not update your password. Please try again.');
          return;
        }

        showSuccess('Password updated. You can now sign in.');
        navigate(APP_ROUTES.ROOT, { replace: true });
      } catch {
        setError(networkError);
      }
    },
  });

  const emailError = emailForm.touched.userEmail && emailForm.errors.userEmail;
  const codeError = otpForm.touched.otp && otpForm.errors.otp;
  const passwordError = passwordForm.touched.userPassword && passwordForm.errors.userPassword;
  const requestAnotherCode = () => {
    setError('');
    setShowPassword(false);
    otpForm.resetForm();
    passwordForm.resetForm();
    setCurrentStep('EMAIL');
  };

  return (
    <AccountLayout showAccessGuide={false}>
      {currentStep === 'EMAIL' && (
        <>
          <h1 className="account-title" id="account-title">Reset your password</h1>
          <p className="account-description">Enter the email address linked to your vendor account.</p>

          <form className="account-form" onSubmit={emailForm.handleSubmit} noValidate>
            {error && <p className="account-error" role="alert">{error}</p>}
            <div className="account-field">
              <label className="account-label" htmlFor="forgotEmail">Email address</label>
              <input
                {...emailForm.getFieldProps('userEmail')}
                className="account-input"
                id="forgotEmail"
                type="email"
                placeholder="you@company.com"
                autoComplete="email"
                autoCapitalize="none"
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? 'recovery-email-error' : undefined}
                required
              />
              {emailError && <p className="account-error" id="recovery-email-error">{emailError}</p>}
            </div>
            <button className="account-primary" type="submit" disabled={emailForm.isSubmitting}>
              {emailForm.isSubmitting ? 'Sending code…' : 'Send reset code'}
            </button>
          </form>
        </>
      )}

      {currentStep === 'OTP' && (
        <>
          <h1 className="account-title" id="account-title">Check your email</h1>
          <p className="account-description">
            If there’s an account for <strong>{confirmedEmail}</strong>, look for a six-digit code in your inbox or spam.
          </p>

          <form className="account-form" onSubmit={otpForm.handleSubmit} noValidate>
            {error && <p className="account-error" role="alert">{error}</p>}
            <div className="account-field">
              <label className="account-label" htmlFor="otpInput">Six-digit code</label>
              <input
                {...otpForm.getFieldProps('otp')}
                className="account-input"
                id="otpInput"
                type="text"
                autoComplete="one-time-code"
                inputMode="numeric"
                maxLength={6}
                aria-invalid={Boolean(codeError)}
                aria-describedby={codeError ? 'recovery-code-error' : undefined}
                required
              />
              {codeError && <p className="account-error" id="recovery-code-error">{codeError}</p>}
            </div>
            <button className="account-primary" type="submit" disabled={otpForm.isSubmitting}>
              {otpForm.isSubmitting ? 'Verifying code…' : 'Verify code'}
            </button>
            <button className="account-link" type="button" disabled={otpForm.isSubmitting} onClick={requestAnotherCode}>
              Use a different email or request a new code
            </button>
          </form>
        </>
      )}

      {currentStep === 'NEW_PASSWORD' && (
        <>
          <h1 className="account-title" id="account-title">Choose a new password</h1>
          <p className="account-description">
            Use at least six characters, including uppercase and lowercase letters, a number, and a symbol.
          </p>

          <form className="account-form" onSubmit={passwordForm.handleSubmit} noValidate>
            {error && <p className="account-error" role="alert">{error}</p>}
            <div className="account-field">
              <label className="account-label" htmlFor="newPassword">New password</label>
              <div className="account-password">
                <input
                  {...passwordForm.getFieldProps('userPassword')}
                  className="account-input"
                  id="newPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? 'recovery-password-error' : undefined}
                  required
                />
                <button
                  className="account-password-toggle"
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-controls="newPassword"
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
                </button>
              </div>
              {passwordError && <p className="account-error" id="recovery-password-error">{passwordError}</p>}
            </div>
            <button className="account-primary" type="submit" disabled={passwordForm.isSubmitting}>
              {passwordForm.isSubmitting ? 'Updating password…' : 'Update password'}
            </button>
            <button className="account-link" type="button" disabled={passwordForm.isSubmitting} onClick={requestAnotherCode}>
              Request a new code
            </button>
          </form>
        </>
      )}
    </AccountLayout>
  );
}
