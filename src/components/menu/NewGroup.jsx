import { Fragment, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { v4 as uuid } from "uuid";
import { CgClose } from "react-icons/cg";
import { LuImagePlus } from "react-icons/lu";
import { auth, db, storage } from "../../firebase";
import defaultUser from "../../assets/defaultUser.png";
import defaultUsers from "../../assets/defaultUsers.jpg";
import { menuActions } from "../../store/menuSlice";
import { uiActions } from "../../store/uiSlice";
import Users from "./Users";

export default function ForwardList() {
  const [chats, setChats] = useState([]);
  const [groupImg, setGroupImg] = useState(false);
  const [imgFile, setImgFile] = useState();
  const [spinner, setSpinner] = useState(false);
  const [mustName, setMustName] = useState(false);
  const newGroupMembers = useSelector((state) => state.menu.newGroupMembers);
  const nightMode = useSelector((state) => state.menu.nightMode);
  const currentUser = auth.currentUser;
  const dispatch = useDispatch();
  const name = useRef();

  useEffect(() => {
    const getChats = () => {
      const unsub = getDoc(doc(db, "userChats", currentUser.uid))
      .then((doc) => {
        if(doc.data()){
          const chats = Object.entries(doc.data())
          setChats(chats)
        }
      });

      return () => {
        unsub();
      };
    };
    currentUser.uid && getChats();
  }, [currentUser.uid]);
  
  const newMemberHandler = (e, type) => {
    try {
      if (type === "add") {
        const userExist = newGroupMembers.find(
          (elem) => elem?.uid === e[1]?.userInfo?.uid
        );
        if (type === "remove") {
          dispatch(
            menuActions.onSetNewGroupMembers({
              type: "remove",
              value: e,
            })
          );
        }

        // adding and removing users for mobile
        if (userExist) {
          dispatch(
            menuActions.onSetNewGroupMembers({
              type: "remove",
              value: e[1]?.userInfo,
            })
          );
        } else {
          dispatch(
            menuActions.onSetNewGroupMembers({
              type: "add",
              value: e[1]?.userInfo,
            })
          );
        }
      }
    } catch (err) {
      console.log(err);
    }
  };

  const groupImgHandler = (e) => {
    const imgURL = URL.createObjectURL(e);

    setImgFile(e);
    setGroupImg(imgURL);
  };

  const createGroupForMembers = async (groupId, groupName, photo) => {
    const membersInfo = [
      ...newGroupMembers,
      {
        displayName: currentUser.displayName,
        photoURL: currentUser.photoURL,
        uid: currentUser.uid,
        admin: currentUser.uid,
      },
    ]

    for (let i = 0; i < membersInfo.length; i++) {
      await updateDoc(doc(db, "userGroups", membersInfo[i].uid), {
        [groupId + ".groupInfo"]: {
          uid: groupId,
          displayName: groupName,
          photoURL: photo,
          admin: currentUser.uid,
          about: "",
        },
        [groupId + ".members"]: membersInfo,
        [groupId + ".lastMessage"]: {
          text: "",
        },
        [groupId + ".date"]: serverTimestamp(),
      }).catch((err) => console.log(err));
    }
    
    await setDoc(doc(db, "chats", groupId), {})
    .then(()=>{
      dispatch(menuActions.onSetNewGroup(false));
      dispatch(menuActions.onSetNewGroupMembers("clear"));
      setSpinner(false);
    });
  }
  
  const createGroup = async () => {
    setSpinner(true);
    const newId = uuid()
    const groupId = newId + "#+gr";
    const groupName = name.current.value;
    const storageRef = ref(storage, uuid());

    try {
      if(imgFile){
        await uploadBytesResumable(storageRef, imgFile).then(async (snapshot) => {
            await getDownloadURL(snapshot.ref).then(async (res) => {
              await createGroupForMembers(groupId, groupName, res)
            })})
        }else{
          await createGroupForMembers(groupId, groupName, null)
        }
        } catch (err) {
          dispatch(uiActions.setCondition("Something went wrong! Please try again later"))
          dispatch(menuActions.onSetNewGroup(false));
          dispatch(menuActions.onSetNewGroupMembers("clear"));
          console.log(err);
    }
  };

  return (
    <Fragment>
      <div className={nightMode ? "newGroupListNight" : "newGroupList"}>
        <div>
          {chats
            ?.sort((a, b) => b[1].date - a[1].date)
            ?.map(
              (chat) =>
                chat?.[1]?.userInfo && (
                  <Users
                    chatVal={chat}
                    onNewMemberHandler={newMemberHandler}
                    key={chat?.[1]?.userInfo?.uid}
                  />
                )
            )}
        </div>
        <div className="chosenMembers">
          <p>Chosen Users</p>
          {newGroupMembers !== "" &&
            newGroupMembers.map((newMember) => (
              <div
                className={nightMode ? `newGroupUserNight ` : `newGroupUser`}
                key={newMember?.uid}
              >
                <img
                  src={newMember?.photoURL ? newMember?.photoURL : defaultUser}
                  alt=""
                />
                <div className="newGroupUserName ">
                  <p>{newMember?.displayName}</p>
                  <p>Online</p>
                </div>
                <CgClose
                  className="removeNewMember"
                  onClick={() => newMemberHandler(newMember, "remove")}
                />
              </div>
            ))}
        </div>
        <div className={nightMode ? "newGroupDetailsNight" : "newGroupDetails"}>
          <p>Details</p>

          <div>
            <p>Group picture</p>
            <img
              src={groupImg ? groupImg : defaultUsers}
              className={groupImg || "miniImg"}
              alt=""
            />
            <input
              type="file"
              name=""
              id="newGroupImg"
              onChange={(e) => {
                if (e?.target?.files[0]?.type.split("/").at(0) !== "image") {
                  dispatch(
                    uiActions.setCondition("Please enter only image file")
                  );
                } else {
                  e?.target?.files[0] && groupImgHandler(e.target.files[0]);
                }
              }}
            />
            <label htmlFor="newGroupImg">
              Upload Picture
              <LuImagePlus />
            </label>
          </div>

          <div>
            <p>Group name</p>
            <input 
            type="text" 
            name="" 
            id="placeholder" 
            ref={name} 
            placeholder={mustName ? "Cannot process without name" : ""} 
            
            />
          </div>

          {spinner ? (
            <span className="saveORnot">
              <div className="loader"></div>
            </span>
          ) : (
            <button
              style={
                newGroupMembers.length === 0
                  ? {}
                  : nightMode
                  ? {
                      backgroundColor: "white",
                      color: "black",
                      cursor: "pointer",
                    }
                  : {
                      backgroundColor: "black",
                      color: "white",
                      cursor: "pointer",
                    }
              }
              onClick={() => {
                newGroupMembers?.length !== 0 &&
                (name?.current?.value?.trim() !== '' ? 
                createGroup() :
                setMustName(true))
              }}
            >
              Create
            </button>
          )}
          
          <button
            onClick={() => {
              spinner || dispatch(menuActions.onSetNewGroup(false));
              dispatch(menuActions.onSetNewGroupMembers("clear"));
            }}
          >
           {spinner ? "Waiting" : "Cancel"}
          </button>

          {/* btn for mobile */}
          <div className="newGroupDetailsBtn">
            <button
              onClick={() => {spinner || 
                dispatch(menuActions.onSetNewGroup(false));
                dispatch(menuActions.onSetNewGroupMembers("clear"));
              }}
            >
              {spinner ? "Waiting" : "Cancel"}
            </button>

            {spinner ? (
              <span className="saveORnot">
                <div className="loader"></div>
              </span>
            ) : (
              <button
                style={
                  newGroupMembers.length === 0
                    ? {}
                    : nightMode
                    ? {
                        backgroundColor: "white",
                        color: "black",
                        cursor: "pointer",
                      }
                    : {
                        backgroundColor: "black",
                        color: "white",
                        cursor: "pointer",
                      }
                }
                onClick={() => {
                  name?.current?.value?.trim() !== '' ?
                  newGroupMembers?.length !== 0 && createGroup() :
                  setMustName(true)
                }}
              >
                Create
              </button>
            )}
          </div>
        </div>
      </div>
    </Fragment>
  );
}
