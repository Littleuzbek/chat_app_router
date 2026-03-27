import { useDispatch } from "react-redux";
import { chatActions } from "../../../store/ChatSlice";
import { uiActions } from "../../../store/uiSlice";
import { auth } from "../../../firebase";


export default function DeleteContext({ selectedUser }) {
  const currentUser = auth.currentUser;
  const isAdmin = selectedUser?.[1]?.channelInfo?.admin === currentUser.uid ||
  selectedUser?.[1]?.groupInfo?.admin === currentUser.uid;
  const chatType = {
    isGroup: selectedUser?.[1]?.groupInfo && true,
    isChannel: selectedUser?.[1]?.channelInfo && true,
  }
  const dispatch = useDispatch();
  const DeleteChat = () => {
    dispatch(chatActions.setDeleteValue(selectedUser));
    dispatch(uiActions.setDoubleDeleteChat(true));
  };

  return <div onClick={() => DeleteChat()}>
    {selectedUser?.[1]?.userInfo ? "Delete chat" : isAdmin ? 
    (chatType?.isGroup && "Delete group") ||
    (chatType?.isChannel && "Delete channel") 
    : (chatType?.isGroup && "Leave group") ||
    (chatType?.isChannel && "Leave channel")
    }
    </div>;
}
