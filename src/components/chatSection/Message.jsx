import { lazy, useEffect, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux";
import { auth } from "../../firebase";
// assets
import defaultUser from '../../assets/defaultUser.png'
import defaultUsers from '../../assets/defaultUsers.jpg'
// icons
import { FaReply } from "react-icons/fa";
// state func
import { chatActions } from "../../store/ChatSlice";
import { uiActions } from "../../store/uiSlice";
// components
const Media = lazy(() => import('./ContentComponents/Media'))
const Files = lazy(() => import('./ContentComponents/Files'))

export default function Message({message, chatType, onContextMenu}) {
  const [imgError, setImgError] = useState(false);
  const [foundMessage, setFoundMessage] = useState(false);
  const currentUser = auth.currentUser;
  const owner = message.senderId === currentUser?.uid;
  const searchResult = useSelector((state) => state.chat.searchResult);
  const ref = useRef(null);
  const dispatch = useDispatch();

  const style = owner
    ? {
        borderRadius: "0px 10px 10px 10px",
        backgroundColor: "grey",
        color: "white",
      }
    : { borderRadius: "10px 0px 10px 10px" };
  
  const forwardedMessageStyle = {
    backgroundColor: "white",
    color: "black",
    // borderRadius: "10px 10px 0 10px",
  }; 

  useEffect(() => {

    if (searchResult) {
      const text = ref.current.attributes["data-message-id"].value === searchResult.id;

      if(text){
        ref?.current?.scrollIntoView({
          behavior: "auto",
        });
        
        setFoundMessage(true);
        setTimeout(() => {
          setFoundMessage(false)
        }, 700);
      }
    }
  }, [searchResult]);

  useEffect(() => {
    ref?.current?.scrollIntoView({
      behavior: "auto",
    });
  }, [ref]);
  
  //   const touchContextMenu = (cmd,e)=>{
    //     if(cmd === 'start'){
      //       contextRef.current = setInterval(() => {
        //         onContextMenu(e, message);
        //         dispatch(chatActions.setHeaderMenu(false))
        //       }, 1000);
        //     }
        
        //     if(cmd === 'stop'){
          //       clearInterval(contextRef.current)
          //     }
          // }

return (
  <div
    className={`message ${owner && "owner"}`}
    style={ foundMessage ? {backgroundColor: "rgba(0, 0, 0, 0.3)"} : {}}
    ref={ ref }
    data-message-id={ message?.messageId }
    onClick={ () => dispatch(uiActions.setHeaderMenu(false)) }  
    onContextMenu={ (e) => {
      e.preventDefault();
      onContextMenu(e, message)
      dispatch(chatActions.setHeaderMenu(false))
    }}
    // onTouchStart={(e)=>{
    //   touchContextMenu('start', e)
    // }}
    // onTouchEnd={(e)=>{
    //   touchContextMenu('stop')
    // }}
    // onTouchCancel={(e)=>{
    //   touchContextMenu('stop')
    // }}
  >
    <img
      src={ imgError ? 
        (!chatType.isUser ? defaultUsers : defaultUser) : message?.senderPic || defaultUser
      }
      alt=""
      onError={() => {
        setImgError(true);
      }}
    />
    <div
      style={owner ? { flexDirection: "row" } : {}}
      onContextMenu={(e) => {
        e.preventDefault();
        onContextMenu(e, message)
        dispatch(chatActions.setHeaderMenu(false))
      }}
    >
      { message?.from &&
        <span className="from" style={owner ? {} : forwardedMessageStyle}>
        <FaReply className="fromIcon"/>
          {message?.from?.senderInfo?.displayName}
      </span>}
      
        {message?.img || message?.video ? (
          <Media src={message} />
        ) : message?.files ? (
          <Files owner={owner} files={message?.files} />
        ) : (
          <p style={style}>{message?.text}</p>
        )}
    </div>
    </div>
  )
}
