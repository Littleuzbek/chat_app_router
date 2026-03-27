import "./ViewContent.css";
// components
import Player from "./Player";
import ZoomContent from "./ZoomContent";
// state functions
import { useDispatch, useSelector } from "react-redux";
import { uiActions } from "../../../store/uiSlice";
import { chatActions } from "../../../store/ChatSlice";

import PreventWindowZoom from "./PreventWindowZoom";

export default function ViewContent() {
  const contentType = useSelector((state) => state.chat.contentType);
  const dispatch = useDispatch();

  PreventWindowZoom();

  window.addEventListener("keyup", (e) => {
    if (e.code === "Escape") {
      dispatch(uiActions.setViewContent(false));
      dispatch(chatActions.setViewContentValue(""));
    }
  });

  return (
    <>
      <div
        className='ViewContent'
        onClick={() => {
          dispatch(uiActions.setViewContent(false));
          dispatch(chatActions.setViewContentValue(""));
        }}
      >
        {contentType === "Image" ? <ZoomContent /> : <Player />}
      </div>
    </>
  );
}
