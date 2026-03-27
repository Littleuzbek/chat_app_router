import { useEffect, useState } from "react";
import "./ForwardList.css";
import defaultUser from "../assets/defaultUser.png";
import defaultUsers from '../assets/defaultUsers.jpg'
import {
  Timestamp,
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "../firebase";
import { useDispatch, useSelector } from "react-redux";
import { uiActions } from "../store/uiSlice";
import { chatActions } from "../store/ChatSlice";

const User = ({onForwardHandler, chatVal}) => {
  const [imgError, setImgError] = useState(false);
  const fallbackImg = chatVal?.[1]?.userInfo ? defaultUser : defaultUsers;

  return (
    <div
      className="forwardingUser"
      onClick={() => {
        onForwardHandler(chatVal);
      }}
    >
      <img
        src={
          imgError
            ? fallbackImg
            : chatVal?.[1]?.userInfo?.photoURL ||
              chatVal?.[1]?.channelInfo?.photoURL ||
              chatVal?.[1]?.groupInfo?.photoURL
        }
        onError={(e) => setImgError(true)}
        alt=""
      />
      <div className="forwardingName">
        <p>
          {chatVal[1]?.userInfo?.displayName ||
            chatVal[1]?.groupInfo?.displayName ||
            chatVal[1]?.channelInfo?.displayName}
        </p>
        <p>Online</p>
      </div>
    </div>
  )
}

export default function ForwardList() {
  const [chats, setChats] = useState([]);
  const currentUser = auth.currentUser;
  const forwardMessage = useSelector((state) => state.chat.forwardMessage);
  const chatInfo = useSelector((state) => state.chat.chatInfo);
  const currentChat = chatInfo?.userData?.at(0) || chatInfo?.groupData?.at(0) || chatInfo?.channelData?.at(0);
  const dispatch = useDispatch();

  useEffect(() => {
    const getChats = async () => {
      const fetchUsers = await getDoc(doc(db, "userChats", currentUser.uid));
      const fetchGroups = await getDoc(doc(db, "userGroups", currentUser.uid));
      const fetchChannels = await getDoc(doc(db, "userChannels", currentUser.uid));

      const all = {
        ...fetchChannels.data(),
        ...fetchGroups.data(),
        ...fetchUsers.data()
      }

      if(all){
        setChats(
          Object.entries(all)
          )
      }

        return () => {
        fetchUsers();
        fetchGroups();
        fetchChannels();
      };
    };
    currentUser.uid && getChats();
  }, [currentUser.uid]);

  const forwardMessageHandler = async (forwardingChatId) =>{
    const text = forwardMessage?.text;

    await addDoc(collection(db, "chats", forwardingChatId, "messages"), {
      text,
      senderPic: currentUser.photoURL,
      senderId: currentUser.uid,
      date: Timestamp.now(),
      from: {
        ...forwardMessage?.from
      },
      documentId: {
        chatId: forwardingChatId,
        subcollection: "message"
      }
  }).catch((err)=>console.log(err));
  }

  const forwardImgHandler = async (forwardingChatId) => {
    const text = forwardMessage?.text;

    await addDoc(collection(db, "chats", forwardingChatId, "messages"), {
      text,
      img: forwardMessage?.img,
      senderPic: currentUser.photoURL,
      senderId: currentUser.uid,
      date: Timestamp.now(),
      from: {
        ...forwardMessage?.from,
      },
      documentId: {
        chatId: forwardingChatId,
        subcollection: "message",
      },
    }).catch((err) => console.log(err));
  };

  const forwardVideoHandler = async (forwardingChatId) => {
    const text = forwardMessage?.text;

    await addDoc(collection(db, "chats", forwardingChatId, "messages"), {
      text,
      video: forwardMessage?.video,
      senderPic: currentUser.photoURL,
      senderId: currentUser.uid,
      date: Timestamp.now(),
      from: {
        ...forwardMessage?.from,
      },
      documentId: {
        chatId: forwardingChatId,
        subcollection: "message",
      },
    }).catch((err) => console.log(err));
  };

  const forwardFileHandler = async (forwardingChatId) => {
    const text = forwardMessage?.text;

    await addDoc(collection(db, "chats", forwardingChatId, "messages"), {
      text,
      files: {...forwardMessage?.files},
      senderPic: currentUser.photoURL,
      senderId: currentUser.uid,
      date: Timestamp.now(),
      from: {
        ...forwardMessage?.from,
      },
      documentId: {
        chatId: forwardingChatId,
        subcollection: "message",
      },
    }).catch((err) => console.log(err));
  };

  const ForwardHandler = async (forwardingUser) => {
    try {
    const forwardingChatId = forwardingUser[0];
    const members = forwardingUser[1]?.members;
    const text = forwardMessage?.text;
    const collectionName = forwardingUser[1]?.groupInfo ? "userGroups" : "userChannels";

    if(forwardMessage?.img){
      forwardImgHandler(forwardingChatId)
    }else if(forwardMessage?.video){
      forwardVideoHandler(forwardingChatId)
    }else if(forwardMessage?.files){
      forwardFileHandler(forwardingChatId)
    }else{
      forwardMessageHandler(forwardingChatId)
    }

    if (forwardingUser?.[1]?.userInfo) {
       updateDoc(doc(db, "userChats", currentUser.uid), {
        [forwardingUser[0] + ".lastMessage"]: {
          text,
        },
        [forwardingUser[0] + ".date"]: serverTimestamp(),
      });
      
       updateDoc(doc(db, "userChats", forwardingUser?.[1]?.userInfo?.uid), {
        [forwardingUser[0] + ".lastMessage"]: {
          text,
        },
        [forwardingUser[0] + ".date"]: serverTimestamp(),
      });
    }

    if (!forwardingUser?.[1]?.userInfo) {
       updateDoc(doc(db, collectionName, currentUser.uid), {
        [forwardingUser[0] + ".lastMessage"]: {
          text,
        },
        [forwardingUser[0] + ".date"]: serverTimestamp(),
      });

      for (let i = 0; i < members.length; i++) {
         updateDoc(doc(db, collectionName, members[i].uid), {
          [forwardingUser[0] + ".lastMessage"]: {
            text,
          },
          [forwardingUser[0] + ".date"]: serverTimestamp(),
        });
      }
    }

      dispatch(chatActions.setForwardMessage(false));
      dispatch(uiActions.setForwardList(false));
    } catch (err) {
      dispatch(chatActions.setForwardMessage(false));
      dispatch(uiActions.setForwardList(false));
      dispatch(uiActions.setCondition('Something went wrong! Please try again later'))
      console.log(err);
    }
  };

  return (
    <div
      className="forwardList"
      onClick={() => dispatch(uiActions.setForwardList(false))}
    >
      <div onClick={(e) => e.stopPropagation()}>
        <div>
          {chats
            ?.sort((a, b) => b[1].date - a[1].date)
            ?.map(
              (chat) =>
                (chat?.[1]?.channelInfo
                  ? chat?.[1]?.channelInfo?.admin === currentUser.uid
                  : true) &&
                chat?.[0] !== currentChat && (
                  <User
                    onForwardHandler={ForwardHandler}
                    chatVal={chat}
                    key={chat?.[0]}
                  />
                )
            )}
        </div>
        <div className="ForwardListAction">
          <button>Cancel</button>
          <button>Send</button>
        </div>
      </div>
    </div>
  );
}
