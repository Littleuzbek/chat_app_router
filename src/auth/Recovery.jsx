import { useRef, useState } from "react";
import classes from './styles/Auth.module.css'
// recovery functions
import { sendPasswordResetEmail } from "firebase/auth";
// state functions
import { auth } from "../firebase";
import { authActions } from "../store/authSlice";
import { useDispatch } from "react-redux";
// icons
import { FaExclamationCircle } from "react-icons/fa";
import { FaCheckCircle } from "react-icons/fa";

export default function ForgotPassword() {
  const resetPassword = useRef();
  const [error, setError] = useState(true);
  const [result, setResult] = useState(false);
  const dispatch = useDispatch();

  const handleResetPassword = (email) => {
    sendPasswordResetEmail(auth, email)
      .then(() => {
        setResult(true)
        setError(false)
      })
      .catch(() => {
        setResult(true)
        setError(true);
      });
  };

  return (
    <div className={classes.recoverySection}>
      <h1>Find your account</h1>
      <p>Please enter your email to change your password</p>
      <input type="email" placeholder="Enter email" ref={resetPassword} />
      <button onClick={() => handleResetPassword(resetPassword.current.value)}>
        Send
      </button>
      {result &&
        (error ? (
          <div className={classes.resettingError}>
            <div>
              <h1>Something went wrong</h1>
              <FaExclamationCircle className={classes.exl} />
            </div>
            <h2>Please try again later</h2>
            <div>
              <button
                onClick={() =>
                  dispatch(authActions.showForgotPasswordForm(true))
                }
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setResult(false);
                }}
              >
                Try again
              </button>
            </div>
          </div>
        ) : (
          <div className={classes.resettingSuccess}>
            <div>
              <h1>Check your inbox</h1>
              <FaCheckCircle className={classes.exl} />
            </div>
            <button
              onClick={() => dispatch(authActions.showForgotPasswordForm(true))}
            >
              Back
            </button>
          </div>
        ))}
    </div>
  );
}
