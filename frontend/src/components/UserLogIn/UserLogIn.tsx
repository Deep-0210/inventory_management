import { useState } from 'react';
import { useFormik } from 'formik';
import { FiArrowRight, FiEye, FiEyeOff } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { APP_ROUTES } from '../../constants/routes';
import { getRequest, postRequest } from '../../Service/Service';
import { logInUserAction, useAppDispatch } from '../../Store/Index';
import type { LogInUserData } from '../../Types/Types';
import AccountLayout from '../layout/AccountLayout';

const signInSchema = yup.object({
  userEmail: yup.string().trim().email('Enter a valid email address').required('Enter your email address'),
  userPassword: yup.string().required('Enter your password'),
});

export default function LogIn() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const form = useFormik({
    initialValues: { userEmail: '', userPassword: '' },
    validationSchema: signInSchema,
    onSubmit: async ({ userEmail, userPassword }, { setStatus }) => {
      setStatus(undefined);
      try {
        const response = await postRequest(API_ENDPOINTS.LOGIN, {
          email: userEmail.trim(),
          password: userPassword,
        });
        if (!response.ok) {
          setStatus(response.message || 'Could not sign in. Please try again.');
          return;
        }

        const profile = await getRequest<LogInUserData>(API_ENDPOINTS.CURRENT_USER);
        if (!profile.ok || !profile.data) {
          setStatus('Could not load your session. Please try again.');
          return;
        }
        dispatch(logInUserAction.logInUserData(profile.data));
        navigate(APP_ROUTES.REQUEST_STOCK, { replace: true });
      } catch {
        setStatus('Could not reach the sign-in service. Check your connection and try again.');
      }
    },
  });

  const emailError = form.touched.userEmail && form.errors.userEmail;
  const passwordError = form.touched.userPassword && form.errors.userPassword;

  return (
    <AccountLayout>
      <h1 className="account-title" id="account-title">Sign in</h1>
      <p className="account-description">Sign in to Deep Inventory to manage your product catalog and track stock requests.</p>

      <form className="account-form" onSubmit={form.handleSubmit} noValidate>
        {typeof form.status === 'string' && <p className="account-error" role="alert">{form.status}</p>}

        <div className="account-field">
          <label className="account-label" htmlFor="userEmail">Email address</label>
          <input
            {...form.getFieldProps('userEmail')}
            className="account-input"
            id="userEmail"
            type="email"
            placeholder="you@company.com"
            autoComplete="username"
            autoCapitalize="none"
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? 'sign-in-email-error' : undefined}
            required
          />
          {emailError && <p className="account-error" id="sign-in-email-error">{emailError}</p>}
        </div>

        <div className="account-field">
          <div className="account-field-heading">
            <label className="account-label" htmlFor="userPassword">Password</label>
            <Link className="account-link" to={APP_ROUTES.FORGOT_PASSWORD}>Forgot password?</Link>
          </div>
          <div className="account-password">
            <input
              {...form.getFieldProps('userPassword')}
              className="account-input"
              id="userPassword"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              autoComplete="current-password"
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? 'sign-in-password-error' : undefined}
              required
            />
            <button
              className="account-password-toggle"
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-controls="userPassword"
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
            </button>
          </div>
          {passwordError && <p className="account-error" id="sign-in-password-error">{passwordError}</p>}
        </div>

        <button className="account-primary" type="submit" disabled={form.isSubmitting}>
          {form.isSubmitting ? 'Signing in…' : 'Sign in'}
          {!form.isSubmitting && <FiArrowRight aria-hidden="true" />}
        </button>
      </form>

      <p className="account-note">
        <strong>Need an account?</strong>
        Ask your admin vendor or super vendor to create one using your email address.
      </p>
    </AccountLayout>
  );
}
