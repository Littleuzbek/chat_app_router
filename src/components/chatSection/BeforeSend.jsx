import { useEffect, Fragment } from "react";
import ReactDOM from "react-dom";
import "./styles/ChatSection.css";
import { FiFile } from "react-icons/fi";
import Backdrop from "../../ui/Backdrop";

export default function BeforeSend({
  beforeSendValue,
  onSetBeforeSend,
  onSend,
  onClearBeforeSendValue,
}) {
  const sourceType = beforeSendValue?.type?.split("/");

  useEffect(()=>{
    if(sourceType.at(-1) === "pdf" || sourceType[0] === 'video' || sourceType[0] === 'image') return
    else{
      onSetBeforeSend(false);
      onClearBeforeSendValue(null);
    }
  },[sourceType, onSetBeforeSend, onClearBeforeSendValue])

  let source = URL.createObjectURL(beforeSendValue);

  const sendHandler = (e) => {
    if (e === "yes") {
      onSend();
      onSetBeforeSend(false);
    } else {
      onSetBeforeSend(false);
      onClearBeforeSendValue(null);
    }
  };

  const BeforeSendComponent = () => {
    return (
      <div className="beforeSend">
        <Backdrop />
        <div className="beforeSendItem">
          {sourceType?.at(0) === "image" && <img src={source} alt="" /> }
          {sourceType?.at(0) === "video" && <video src={source}></video> }
          {sourceType?.at(-1) === "pdf" &&
            <div className="pdfFile">
              <p>{beforeSendValue?.name}</p>
              <FiFile className="fileIcon" />
            </div>}
          <div className="btns">
            <button onClick={() => sendHandler("no")}>Don't send</button>
            <button onClick={() => sendHandler("yes")}>Send</button>
          </div>
        </div>
      </div>
    );
  };

  const portal = document.getElementById("modal");

  return <Fragment>{ReactDOM.createPortal(<BeforeSendComponent />, portal)}</Fragment>;
}