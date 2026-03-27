import "../Oncontext.css";
import ForwardMessage from "./ForwardMessage";
import Copy from "./Copy";
import { useDispatch, useSelector } from "react-redux";
import { auth } from "../../../firebase";
import { chatActions } from "../../../store/ChatSlice";
import { uiActions } from "../../../store/uiSlice";

const DeleteMessage = ({messageId}) => {
  const dispatch = useDispatch();

  const DeleteChosenMessage = async () => {
    dispatch(uiActions.setDoubleDeleteMessage(true));
    dispatch(chatActions.setDeleteValue(messageId));
  };
  return <div onClick={() => DeleteChosenMessage()} style={{color: 'red'}}>Delete</div>;
};

export default function MessageContext({ leftVal, topVal, messagesId }) {
  // const nightMode = useSelector((state) => state.menu.nightMode);
  const chatInfo = useSelector(state => state.chat.chatInfo);
  const currentUser = auth.currentUser;

  return (
    <div
      className={"messageContext"}
      style={{ left: leftVal + "px", top: topVal + "px" }}
    >
      <Copy copiyingText={messagesId?.text} />
      <ForwardMessage message={messagesId} />
      { chatInfo?.chatType?.isChannel ? (
        chatInfo?.channelData?.at(1)?.channelInfo?.admin === currentUser.uid && (
          <DeleteMessage messageId={messagesId} />
        )
      ) : (
        <DeleteMessage messageId={messagesId} />
      )}
    </div>
  );
}
