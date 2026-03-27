import { Link, useLocation } from "react-router";
import defaultUser from "../../assets/defaultUser.png";
import defaultUsers from "../../assets/defaultUsers.jpg";
import { useState } from "react";
import "./styles/ListSection.css";

export default function User({ chatVal, onGetPosition }) {
  const [imgError, setImgError] = useState(false);
  const fallbackImg = chatVal[1]?.userInfo ? defaultUser : defaultUsers;
  const encodedId = encodeURIComponent(chatVal[0]);
  const url = useLocation();
  // const contextRef = useRef();

  // const touchContextMenu = (cmd, e)=>{
  //   if(cmd === 'start'){
  //     contextRef.current = setInterval(() => {
  //       onGetPosition(e, chatVal);
  //     }, 1000);
  //   }

  //   if(cmd === 'stop'){
  //     clearInterval(contextRef.current)
  //   }
  // }
  
  return (
    <Link
      to={`/${
        chatVal[1].channelInfo?.admin ||
        chatVal[1].groupInfo?.admin ||
        chatVal[1].userInfo.uid 
      }/${encodedId}`}
      className="user"
      onContextMenu={(e) => {
        e.stopPropagation();
        onGetPosition(e, chatVal);
      }}
      style={url.pathname?.includes(encodedId) ? {backgroundColor: "rgb(190, 190, 190)"} : {}}
      // onTouchStart={(e) => {
      //   touchContextMenu('start',e)
      // }}
      // onTouchEnd={(e)=>{
      //   touchContextMenu('stop')
      // }}
    >
      <img
        src={
          imgError
            ? fallbackImg
            : chatVal[1]?.userInfo?.photoURL ||
              chatVal[1]?.groupInfo?.photoURL ||
              chatVal[1]?.channelInfo?.photoURL ||
              fallbackImg
        }
        alt=""
        onError={() => setImgError(true)}
      />
      <div className="textSection">
        <p>
          {chatVal[1]?.userInfo?.displayName ||
            chatVal[1]?.groupInfo?.displayName ||
            chatVal[1]?.channelInfo?.displayName}
        </p>
        <p>{chatVal[1]?.lastMessage?.text}</p>
      </div>
    </Link>
  );
}
