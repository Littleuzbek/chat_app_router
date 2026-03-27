import "./styles/ChatSection.css";
import Header from "./Header";
import Messages from "./Messages";
import Input from "./Input";
// import { useDispatch } from "react-redux";
import { auth, db } from "../../firebase";
// import { chatActions } from "../../store/ChatSlice";
// import { uiActions } from "../../store/uiSlice";
import { doc, getDoc } from "firebase/firestore";
import { useLoaderData } from "react-router";
import { useDispatch } from "react-redux";
import { useEffect } from "react";
import { chatActions } from "../../store/ChatSlice";

export default function ChatSection() {
  // const [wallPaper, setWallPaper] = useState();
  // const [lastChatDocument, setLastChatDocument] = useState();
  // const chatThemeValue = useSelector((state) => state.menu.chatThemeValue);
  // const selected = useSelector((state) => state.chat.selected);
  const dispatch = useDispatch();
  
  const data = useLoaderData()
  const chatDocuments = data?.groupData?.at(1)?.chatDocuments || data?.channelData?.at(1)?.chatDocuments || data?.userData?.at(1)?.chatDocuments;
  useEffect(() => {
    dispatch(chatActions.setChatInfo(data))
  },[data])
  // const closeContextMenu = () => {
  //   (
  //     uiActions.setClickValue({
  //       type: "message",
  //       value: false,
  //     })
  //   );
  //   (
  //     uiActions.setClickValue({
  //       type: "list",
  //       value: false,
  //     })
  //   );
  //   (chatActions.setHeaderMenu(false));
  // };
  return (
    <div
      className="chatSection"
      // style={{
      //   backgroundImage: `url(${
      //     chatThemeValue === "" ? wallPaper?.inUse : chatThemeValue
      //   })`,
      // }} 
      // onClick={() => closeContextMenu()}
    >
      <>
        <Header 
          headerVal={data} 
        />
          <Messages
            data={data}
            chatDocuments={chatDocuments}
          />
          <Input
            data={data}
            chatDocuments={chatDocuments}
          />
      </>
    </div>
  );
}

export const ChatInfoLoader = async ({ params }) => {
  const { userId, chatId } = params;
  const currentUser = auth.currentUser;

  let groupData;
  let channelData;
  let userData;
  
  const isGroup = chatId.includes("#+gr");
  const isChannel = chatId.includes("#+ch");
  const isUser = chatId.includes("#+u");
  
  if(isGroup){
    const group = (await getDoc(doc(db, "userGroups", currentUser.uid))).data();
    const found = Object.entries(group).find((u) => u?.at(0) === chatId);
    groupData = found;
  }

  if (isChannel) {
    const channel = (await getDoc(doc(db, "userChannels", currentUser.uid))).data();
    const found = Object.entries(channel).find((u) => u?.at(0) === chatId);
    channelData = found;
  }

  if (isUser) {
    const user = (await getDoc(doc(db, "userChats", currentUser.uid))).data();
    const found = Object.entries(user).find((u) => u?.at(0) === chatId);
    userData = found
  }

  const data = {
    chatType: {
      isGroup: isGroup,
      isChannel: isChannel,
      isUser: isUser,
    },
    groupData: groupData,
    channelData: channelData,
    userData: userData,
    userId: userId
  };

  return data;
};
