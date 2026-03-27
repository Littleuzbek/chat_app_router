import "../Oncontext.css";
import ClearHistory from "./ClearHistory";
import DeleteContext from "./DeleteContext";
import { useDispatch } from "react-redux";
import { uiActions } from "../../../store/uiSlice";
import { auth } from "../../../firebase";

export default function ListContext({
  leftVal,
  topVal,
  selectedUser,
}) {
  // const nightMode = useSelector((state) => state.menu.nightMode);
  const currentUserId = auth?.currentUser?.uid;
  const isAdmin = (selectedUser?.[1]?.groupInfo?.admin || selectedUser?.[1]?.channelInfo?.admin) === currentUserId;
  const isUserChat = selectedUser?.[1]?.userInfo;
  const dispatch = useDispatch();
  return (
    <div
      className={false? 'listContextNight' : "listContext"}
      style={{ left: leftVal + "px", top: topVal + "px" }}
      onClick={()=>{
        dispatch(
          uiActions.toggleContextValue({
            type: "list",
            value: false,
          })
        )}}
    >
      <ClearHistory selectedUser={selectedUser} isUserChat={isUserChat} isAdmin={isAdmin}/>
      <DeleteContext selectedUser={selectedUser}/>
    </div>
  );
}
