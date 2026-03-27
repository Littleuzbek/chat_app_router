import { useEffect, useRef, useState } from "react";
import './styles/ChatSection.css'
// server method
import { Timestamp, addDoc, collection, doc, serverTimestamp, updateDoc } from "firebase/firestore";
// componets for emoji keys
import EmojiPicker from "emoji-picker-react";
import { EmojiStyle } from "emoji-picker-react";
// icons
import { GrEmoji } from "react-icons/gr";
import { GoPaperclip } from "react-icons/go";
import { IoSend } from "react-icons/io5";
import { auth, db, storage } from "../../firebase";
// auto id generator
import { v4 as uuid } from "uuid";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import BeforeSend from "./BeforeSend";
import { useDispatch } from "react-redux";
import { uiActions } from "../../store/uiSlice";

export default function Input({data}) {
  const [text, setText] = useState("");
  const [media, setMedia] = useState(null);
  const [emojiBox, setEmojiBox] = useState(false);
  const [beforeSend, setBeforeSend] = useState(false);
  const chatId = data?.groupData?.at(0) || data?.channelData?.at(0) || data?.userData?.at(0);
  const currentUser = auth.currentUser;
  const userId = data?.userId;
  const timeOff = useRef()
  const dispatch = useDispatch();

  const UpdateUserListMessage = async (text) => {
    if ( data?.chatType?.isUser ) {
      const userData = data?.userData;
      await updateDoc(doc(db, "userChats", currentUser.uid), {
        [chatId + ".lastMessage"]: {
          text,
        },
        [chatId + ".date"]: serverTimestamp(),
        // [chatId + ".userInfo"]: {
        //   uid: userData?.[1].,
        //   displayName: currentUser.displayName,
        //   photoURL: currentUser.photoURL,
        // },
      });

      await updateDoc(doc(db, "userChats", userId), {
        [chatId + ".lastMessage"]: {
          text,
        },
        [chatId + ".date"]: serverTimestamp(),
        [chatId + ".userInfo"]: {
          uid: currentUser.uid,
          displayName: currentUser.displayName,
          photoURL: currentUser.photoURL,
        },
      });
  }

  
  if ( !data?.chatType?.isUser ) {
    const collection = data?.chatType?.isGroup ? "userGroups" : "userChannels";
    const members = data?.groupData?.at(1)?.members || data?.channelData?.at(1)?.members;

    await updateDoc(doc(db, collection, currentUser.uid), {
      [chatId + ".lastMessage"]: {
        text,
      },
      [chatId + ".date"]: serverTimestamp(),
    });
    
    for (let i = 0; i < members?.length; i++) {
      try{
        await updateDoc(doc(db, collection, members[i]?.uid), {
          [chatId + ".lastMessage"]: {
            text,
          },
          [chatId + ".date"]: serverTimestamp(),
        });
      }catch(err){
        console.log();
    }
    }
  }
};

  useEffect(() => {
    if (media) {
      setBeforeSend(true);
    }
}, [media]);

const sendImage = async (name, downloadURL) => {
  await addDoc(collection(db, "chats", chatId, 'messages'), {
      text: name,
      senderPic: currentUser.photoURL,
      senderId: currentUser.uid,
      date: Timestamp.now(),
      img: downloadURL,
      documentId: {
        chatId: chatId,
        subcollectionId: 'messages'
      }
  })
    .then(() => UpdateUserListMessage(`${name}`))
    .catch((err) => console.log(err));
};

const sendVideo = async (name, downloadURL) => {
  await addDoc(collection(db, "chats", chatId, 'messages'), {
      text: name,
      senderPic: currentUser.photoURL,
      senderId: currentUser.uid,
      date: Timestamp.now(),
      video: downloadURL,
      documentId: {
        chatId: chatId,
        subcollectionId: 'messages'
      }
  })
    .then(() => UpdateUserListMessage(`${name}`))
    .catch((err) => console.log(err));
};

const sendFile = async (name, downloadURL) => {
  await addDoc(collection(db, "chats", chatId, 'messages'), {
      text: name,
      senderPic: currentUser.photoURL,
      senderId: currentUser.uid,
      date: Timestamp.now(),
      files: {
        nameOf: name,
        fileURL: downloadURL,
      },
      documentId: {
        chatId: chatId,
        subcollectionId: 'messages'
      }
  })
    .then(() => UpdateUserListMessage(`${name}`))
    .catch((err) => console.log(err));
}

  const sendHandler = async () =>{
    const sourceType = media?.type.split("/");
    setText("");

    if (media) {
      dispatch(uiActions.setUploadProgress(1))
      const storageRef = ref(storage, uuid());
      const uploadTask = uploadBytesResumable(storageRef, media);
      setMedia(null);

      uploadTask.on(
        "state_changed",
        (snapshot) => {
          const progress =
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            dispatch(uiActions.setUploadProgress(progress))
          switch (snapshot.state) {
            case "paused":
              // console.log("Upload is paused");
              break;
            case "running":
              // console.log("Upload is running");
              break;

            default:
          }
        },
        (error) => {
          console.log(error);
        },
        async () => {
          await getDownloadURL(uploadTask.snapshot.ref).then(
            async (downloadURL) => {
              if (sourceType[0] === "image") {
               sendImage(media?.name, downloadURL)
              }
              if (sourceType[0] === "video") {
                sendVideo(media?.name, downloadURL)
              }
              if (sourceType.at(-1) === "pdf") {
                sendFile(media?.name, downloadURL)
              }
            }
          );
        }
      );
    }else{
      // for (let index = 0; index < 1001; index++) {
      addDoc(collection(db, "chats", chatId, 'messages'), {
        text: text,
        senderPic: currentUser.photoURL,
        senderId: currentUser.uid,
        date: Timestamp.now(),
        documentId: {
          chatId: chatId,
          subcollectionId: 'messages'
        }
      }).catch((err) => {
        console.log(err);
      });
    // }
      UpdateUserListMessage(text);
    }
  
    setText("");
  }

  const emojiHandler = (key) => {
    setEmojiBox(true);
    clearTimeout(timeOff.current);

    if (key !== "on") {
      if (key !== "mouseIn") {
        timeOff.current = setTimeout(() => {
          setEmojiBox(false);
        }, 300);
      }

      if (key === "mouseOut") {
        setEmojiBox(false);
      }
    }
  };

  const keyboardCommandHandler = () => {
    if (text !== "" || media) {
        sendHandler();
    }
  };

  return (
    <div className='sendMessage' >
    {/* <div className={classes.sendMessage} onFocus={()=>dispatch(chatActions.setHeaderMenu(false))}> */}
    <div>
      <GrEmoji
        className='emojI'
        onMouseEnter={() => {
          emojiHandler("on");
        }}
        onMouseLeave={() => {
          emojiHandler('off');
        }}
      />
      <input
        type="text"
        placeholder="Message"
        onChange={(e) => setText(e.target.value)}
        value={text}
        // handlerSend function works when user presses enter btn
        onKeyDown={(e) => {(e.code === "Enter" || e.code === "NumpadEnter" || e.code === "click") &&
        keyboardCommandHandler(e.code)}
      }
      />
      <input
        type="file"
        name=""
        id="fileRecieve"
        style={{ display: "none" }}
        onChange={(e) => {
          setMedia(e.target.files[0]);
        }}
        value={""}
        accept="video/*,image/*,application/pdf"
      />
      <label htmlFor='fileRecieve'>
        <GoPaperclip className='clip' />
      </label>
      <IoSend className="send" onClick={(e) => keyboardCommandHandler(e.type)} />
    </div>
        {beforeSend && (
        <BeforeSend
            beforeSendValue={media}
            onSetBeforeSend={setBeforeSend}
            onSend={sendHandler}
            onClearBeforeSendValue={setMedia}
            />
        )}
    {emojiBox && (
      <div
        className='emojiBox'
        onMouseEnter={() => {
          emojiHandler("mouseIn");
        }}
        onMouseLeave={() => {
          emojiHandler("mouseOut");
        }}
      >
        <EmojiPicker
          height={350}
          onEmojiClick={(e) => setText((prevEmoji) => prevEmoji + e?.emoji)}
          emojiStyle={EmojiStyle.NATIVE}
          />
      </div>
    )}
  </div>
  )
}
