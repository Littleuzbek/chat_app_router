import "./AddMembers.css";
import "./AddMembersNight.css";
import "./AddMembersMini.css";
import { useEffect, useState } from "react";
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "../../firebase";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import AddingMembers from "./AddingMembers";
import { uiActions } from "../../store/uiSlice";

export default function AddMembers() {
  const [nonMembers, setNonMembers] = useState([]);
  const [data, setData] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [spinner, setSpinner] = useState(false);
  // const nightMode = useSelector((state) => state.menu.nightMode);
  const chatInfo = useSelector((state) => state.chat.chatInfo);
  const chatId = chatInfo?.groupData?.[0] || chatInfo?.channelData?.[0]
  const currentUser = auth.currentUser;
  const dispatch = useDispatch();

  useEffect(() => {
    const getChats = async () => {
      const collection = chatInfo?.chatType?.isGroup ? "userGroups" : "userChannels";

      const unsubscribe = onSnapshot(doc(db, collection, currentUser.uid), async (res) => {
        const groupsOrChannels = Object.entries(res.data())?.find((u) => u?.[0] === chatId);
        if(groupsOrChannels){
            setData(groupsOrChannels)
            // getting users from my list 
            await getDoc(doc(db, "userChats", currentUser.uid)).then((doc) => {
              if (doc.data()) {
                const userList = Object.entries(doc.data());
                // removing existing members from list
                const MembersId = new Set(
                  groupsOrChannels[1]?.members.map((member) => member.uid)
                );
                const nonMember = userList.filter(
                  (user) => !MembersId.has(user?.[1]?.userInfo?.uid)
                );
                // setting filtered list
                setNonMembers(nonMember);
              }
            });
          }
      });

      return () => unsubscribe()
    };

    currentUser.uid && getChats();
  }, [currentUser.uid, user]);

  const selectHandler = (newUser) => {
    const userExist = selectedUsers?.find((user) => user.uid === newUser.uid);

    if (selectedUsers.length !== 0) {
      if (!userExist) {
        setSelectedUsers([...selectedUsers, newUser]);
      } else {
        // removing existing user
        const filteredList = selectedUsers.filter((user) => user !== userExist);
        setSelectedUsers([...filteredList]);
      }
    } else {
      setSelectedUsers([newUser]);
    }
  };

  const addToMembers = async () => {
    try {
      setSpinner(true);
      const documentID = data?.[0];
      const existingMembers = data?.[1].members
      const Members = [...existingMembers, ...selectedUsers];
      const collestion = data?.[1]?.groupInfo ? "userGroups" : "userChannels";
      const infoType = data?.[1]?.groupInfo ? "groupInfo" : "channelInfo";
      const linkOrAbout = data?.[1]?.groupInfo ? 'about' : 'linkName';

      for (let i = 0; i < Members.length; i++) {
        await updateDoc(doc(db, collestion, Members[i].uid), {
          [documentID + `.${infoType}`]: {
            uid: documentID,
            displayName: data?.[1]?.groupInfo?.displayName || data?.[1]?.channelInfo?.displayName,
            photoURL: data?.[1]?.groupInfo?.photoURL || data?.[1]?.channelInfo?.photoURL,
            admin: data?.[1]?.groupInfo?.admin || data?.[1]?.channelInfo?.admin,
            [linkOrAbout]: data?.[1]?.groupInfo?.about || data?.[1]?.channelInfo?.linkName,
          },
          [documentID + ".members"]: [...Members],
          [documentID + ".lastMessage"]: {
            text: data?.[1]?.lastMessage?.text,
          },
          [documentID + ".date"]: serverTimestamp(),
        }).then(() => {
          setSpinner(false);
          setNonMembers([]);
          setSelectedUsers("");
          dispatch(uiActions.setAddMembers(false));
          dispatch(uiActions.setCondition("Added successfully"));
        });
      }
    } catch (err) {
      console.log(err);
      setSpinner(false);
      setSelectedUsers("");
      setNonMembers([]);
      dispatch(uiActions.setAddMembers(false));
      dispatch(
        uiActions.setCondition("Something went wrong! Please try again later")
      );
    }
  };

  return (
    // <div className={nightMode ? "addMembersNight" : "addMembers"}>
    <div className="addMembers">
      <div>
        {nonMembers
          ?.sort((a, b) => b[1].date - a[1].date)
          ?.map(
            (chat) =>
              chat?.[1]?.userInfo && (
                <AddingMembers
                  chat={chat}
                  onSelect={selectHandler}
                  key={chat[0]}
                />
              )
          )}
      </div>
      {/* <div className={nightMode ? "addMemberBtnNight" : "addMemberBtn"}> */}
      <div className="addMemberBtn">
        <button
          onClick={() => {
            dispatch(uiActions.setAddMembers(false));
            setSelectedUsers("");
            setNonMembers([]);
          }}
        >
          cancel
        </button>
        <button
          // style={
          //   selectedUsers.length !== 0
          //     ? nightMode
          //       ? {
          //           backgroundColor: "white",
          //           cursor: "pointer",
          //           color: "black",
          //         }
          //       : {
          //           backgroundColor: "black",
          //           cursor: "pointer",
          //           color: "white",
          //         }
          //     : {}
          // }
          style={selectedUsers.length !== 0 ? 
            {  backgroundColor: "black",
               cursor: "pointer",
               color: "white",
            } : {}}
          onClick={() => {
            return selectedUsers.length !== 0 ? addToMembers() : "";
          }}
        >
          add
        </button>
      </div>
      {spinner && <div className="Loader"></div>}
    </div>
  );
}
