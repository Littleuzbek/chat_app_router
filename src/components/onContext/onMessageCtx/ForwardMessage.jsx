import { useDispatch } from "react-redux";
import { chatActions } from "../../../store/ChatSlice";
import { uiActions } from "../../../store/uiSlice";

export default function ForwardMessage({ message }) {
  const dispatch = useDispatch();

  const ForwardHandler = async () => {
    dispatch(uiActions.setForwardList(true));
    dispatch(chatActions.setForwardMessage(message));
  };

  return <div onClick={() => ForwardHandler()}>Forward Message</div>;
}
