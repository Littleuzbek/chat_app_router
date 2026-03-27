import { useRef, useState } from "react";
import classes from './styles/Auth.module.css'
// auth functions
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
// state functions
import { useDispatch } from "react-redux";
import { authActions } from "../store/authSlice";
import { uiActions } from "../store/uiSlice";
// icons
import { BsFillEyeFill } from "react-icons/bs";
import { BsFillEyeSlashFill } from "react-icons/bs";

export default function Login({ onChange, onChangeValue }) {
  const existingEmail = useRef();
  const existingPassword = useRef();
  const [togglePassword, setTogglePassword] = useState(true);
  const [error, setError] = useState();
  const passAttr = togglePassword ? "password" : "text";
  const dispatch = useDispatch();

  const signInUser = (email, password) => {
    if (email !== "" && password !== "") {
      signInWithEmailAndPassword(auth, email, password)
        .then((response) => {
          dispatch(uiActions.setCondition("Login success"));
        })
        .catch(() => setError("Email or password is wrong!"));
    } else {
      setError("Please enter requirements");
    }
  };

  const EnterHandler = (e) => {
    if (e === "NumpadEnter" || e === "Enter") {
      signInUser(existingEmail.current.value, existingPassword.current.value);
    }
  };

  return (
    <div className={classes.login} onKeyDown={(e) => EnterHandler(e.code)}>
      <h1>Login</h1>
      <input
        required
        type="text"
        placeholder="Enter email"
        title="Enter your email"
        ref={existingEmail}
      />
      <div className={classes.password}>
        <input
          required
          type={passAttr}
          placeholder="Enter password"
          title="Enter your password"
          ref={existingPassword}
        />
        {togglePassword ? (
          <BsFillEyeSlashFill
            className={classes.hidePassword}
            onClick={() => setTogglePassword(!togglePassword)}
          />
        ) : (
          <BsFillEyeFill
            className={classes.showPassword}
            onClick={() => setTogglePassword(!togglePassword)}
          />
        )}
      </div>
      <div className={classes.btnContainer}>
        <button
          onClick={() =>
            signInUser(
              existingEmail.current.value,
              existingPassword.current.value
            )
          }
        >
          Login
        </button>
        <button onClick={() => onChange(!onChangeValue)}>Sign Up</button>
      </div>
      <p
        onClick={() => {
          dispatch(authActions.showForgotPasswordForm(false));
        }}
      >
        Forgot Password?
      </p>
      <p>{error}</p>
    </div>
  );
}
