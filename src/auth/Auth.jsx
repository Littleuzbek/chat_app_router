import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import classes from "./styles/Auth.module.css";
// components
import Login from "./Login";
import SignUp from "./SignUp";
import Recovery from "./Recovery";
// state functions
import { authActions } from "../store/authSlice";
// icons
import { CiCirclePlus } from "react-icons/ci";
// import "./AuthMini.css"

export default function Auth() {
  const [toggleRegis, setToggleRegis] = useState(false);
  const showSignInForm = useSelector((state) => state.auth.showSignInForm);
  const showForgotPasswrodForm = useSelector(
    (state) => state.auth.showForgotPasswrodForm
  );
  const dispatch = useDispatch();

  return (
    <>
      {showSignInForm && (
        <div
          className={classes.Auth}
          onClick={() => dispatch(authActions.showSignInForm(false))}
        >
          <CiCirclePlus className={classes.authButton} />
          <p>START THE CHAT</p>
        </div>
      )}
      {showSignInForm ||
        (showForgotPasswrodForm ? (
          <div className={classes.register}>
            {toggleRegis || (
              <Login onChange={setToggleRegis} onChangeValue={toggleRegis} />
            )}
            {toggleRegis && (
              <SignUp onChange={setToggleRegis} onChangeValue={toggleRegis} />
            )}
          </div>
        ) : (
          <Recovery />
        ))}
    </>
  );
}
