// state func
import { useDispatch } from "react-redux";
import { uiActions } from "../../../store/uiSlice";
import { chatActions } from "../../../store/ChatSlice";

export default function Media({src}) {
  const dispatch = useDispatch();

  const ViewContentHandler = (e) => {
    dispatch(chatActions.setViewContentValue(e.target.currentSrc));

    if (document.pictureInPictureElement) {
      document?.exitPictureInPicture();
      dispatch(uiActions.setViewContent(false));
    }

    if (src?.img) {
      dispatch(chatActions.setContentType("Image"));
    }
    if (src?.video) {
      dispatch(chatActions.setContentType("Video"));
    }

    setTimeout(() => {
      dispatch(uiActions.setViewContent(true));
    }, 100);
  };

  return (
    <>
      {src?.img ? (
        <img
          src={src?.img}
          alt=""
          id={src?.id}
          onClick={(e) => ViewContentHandler(e)}
          style={{marginTop: "5px", cursor: "pointer"}}
          loading="lazy"
        />
      ) : (
        <video
          src={src?.video}
          id={src?.id}
          onClick={(e) => ViewContentHandler(e)}
          muted
          autoPlay
          loop
          playsInline
          style={{marginTop: "5px", cursor: "pointer"}}
        ></video>
      )}
    </>
  );
}
