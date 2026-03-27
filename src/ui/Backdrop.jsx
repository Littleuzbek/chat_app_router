import "./Backdrop.css";
import { Fragment } from "react";
import ReactDOM from "react-dom";
// state functions
import { useDispatch } from "react-redux";
import { menuActions } from '../store/menuSlice';
import { uiActions } from "../store/uiSlice";

export default function Backdrop() {
  const dispatch = useDispatch();

  const portal = document.getElementById("backdrop");

  const handleClose = () => {
    dispatch(menuActions.onToggleSettings(false));
    dispatch(menuActions.onToggleProfileEdit(false))
    dispatch(menuActions.onSettingsAnimation('settings'));
    dispatch(uiActions.setMenu(false));
  };

  return (
    // creating portal for backdrop
    <Fragment>
      {ReactDOM.createPortal(
        <div className='backDrop' onClick={() => handleClose()}></div>,
        portal
      )}
    </Fragment>
  );
}
