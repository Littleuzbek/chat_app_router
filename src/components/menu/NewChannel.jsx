import { useEffect, useRef, useState } from "react";
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { useDispatch, useSelector } from "react-redux";
import { v4 as uuid } from "uuid";
import { auth, db, storage } from "../../firebase";
import defaultUser from "../../assets/defaultUser.png";
import defaultUsers from "../../assets/defaultUsers.jpg";
import { CgClose } from "react-icons/cg";
import { LuImagePlus } from "react-icons/lu";
import { menuActions } from "../../store/menuSlice";
import { uiActions } from "../../store/uiSlice";
import Users from "./Users";

export default function NewChannel() {
  const [chats, setChats] = useState([]);
  const [channelImg, setChannelImg] = useState(false);
  const [imgFile, setImgFile] = useState();
  const [spinner, setSpinner] = useState(false);
  const [mustName, setMustName] = useState(false);
  const newChannelMembers = useSelector(
    (state) => state.menu.newChannelMembers
  );
  const nightMode = useSelector((state) => state.menu.nightMode);
  const currentUser = auth.currentUser;
  const dispatch = useDispatch();
  const name = useRef();
  const link = useRef();

  useEffect(() => {
    const getChats = () => {
      const unsub = onSnapshot(doc(db, "userChats", currentUser.uid), (doc) => {
        if (doc.data()) {
          setChats(doc.data());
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
        const userExist = newChannelMembers.find(
          (elem) => elem?.uid === e[1]?.userInfo?.uid
        );

        if (type === "remove") {
          dispatch(
            menuActions.onSetNewChannelMembers({
              type: "remove",
              value: e,
            })
          );
        }

        // adding and removing users for mobile
        if (userExist) {
          dispatch(
            menuActions.onSetNewChannelMembers({
              type: "remove",
              value: e[1]?.userInfo,
            })
          );
        } else {
          dispatch(
            menuActions.onSetNewChannelMembers({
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

  const channelImgHandler = (e) => {
    const imgURL = URL.createObjectURL(e);

    setImgFile(e);
    setChannelImg(imgURL);
  };

  const creatChannelForMembers = async (channelId, channelName, linkName, photo) => {
      const membersInfo = [
        ...newChannelMembers,
        {
          displayName: currentUser.displayName,
          photoURL: currentUser.photoURL,
          uid: currentUser.uid,
          admin: currentUser.uid,
        },
      ];
      
      for (let i = 0; i < membersInfo.length; i++) {
        await updateDoc(doc(db, "userChannels", membersInfo[i].uid),
        {
          [channelId + ".channelInfo"]: {
            uid: channelId,
            displayName: channelName,
            photoURL: photo,
            admin: currentUser.uid,
            linkName: linkName,
          },
          [channelId + ".members"]: membersInfo,
          [channelId + ".lastMessage"]: {
            text: "",
          },
          [channelId + ".date"]: serverTimestamp(),
        }
        )
      }

      await setDoc(doc(db, "chats", channelId), {})
      .then(() => {
        dispatch(menuActions.onSetNewChannelMembers("clear"));
        dispatch(menuActions.onSetNewChannel(false));
        setSpinner(false);
      });
  };

  const createChannel = async () => {
    setSpinner(true);
    const newId = uuid();
    const channelId = newId + "#+ch";
    const channelName = name.current.value;
    const storageRef = ref(storage, uuid());
    const LinkNameInLowerCase = link?.current?.value.toLowerCase();
    
    try {
      if(imgFile){
        await uploadBytesResumable(storageRef, imgFile).then(async (snapshot) => {
          await getDownloadURL(snapshot.ref).then(async (res) => {
            await creatChannelForMembers(channelId, channelName, LinkNameInLowerCase, res);
          });
        });
      }else{
        await creatChannelForMembers(channelId, channelName, LinkNameInLowerCase, null);
      }
    } catch (err) {
      dispatch(uiActions.setCondition("Something went wrong! Please try again later"))
      dispatch(menuActions.onSetNewChannel(false));
      dispatch(menuActions.onSetNewChannelMembers("clear"));
      setSpinner(false);
      console.log(err);
    }
  };

  return (
      <div className={nightMode ? "newGroupListNight" : "newGroupList"}>
        <div>
          {Object.entries(chats)
            ?.sort((a, b) => b[1].date - a[1].date)
            ?.map(
              (chat) =>
                chat?.[1]?.userInfo && (
                  <Users
                    onNewMemberHandler={newMemberHandler}
                    chatVal={chat}
                    key={chat?.[1]?.userInfo?.uid}
                  />
                )
            )}
        </div>
        <div className="chosenMembers">
          <p>Chosen Users</p>
          {newChannelMembers !== "" &&
            newChannelMembers.map((newMember) => (
              <div
                className={nightMode ? `newGroupUserNight ` : `newGroupUser`}
                key={newMember?.uid}
              >
                <img
                  src={newMember?.photoURL ? newMember?.photoURL : defaultUser}
                  alt=""
                />
                <div className="newGroupUserName">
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
        <div className="newChannelDetails">
          <p>Details</p>

          <div className="newChannelPictureContainer">
            <p>Channel picture</p>
            <img
              src={channelImg ? channelImg : defaultUsers}
              alt=""
              accept="image/*"
              className={channelImg || "miniImg"}
            />
            <input
              type="file"
              name=""
              id="newChannelImg"
              accept="image/*"
              onChange={(e) => {
                if (e?.target?.files[0]?.type.split("/").at(0) !== "image") {
                  dispatch(
                    uiActions.setCondition("Please enter only image file")
                  );
                } else {
                  e?.target?.files[0] && channelImgHandler(e.target.files[0]);
                }
              }}
            />
            <label htmlFor="newChannelImg">
              Upload Picture
              <LuImagePlus />
            </label>
          </div>

          <div className="newChannelNaming">
            <p>Channel Name</p>
            <input
              type="email"
              name=""
              id="placeholder"
              ref={name}
              required
              title="Please fill out requirements"
              placeholder={mustName ? "Cannot process without name" : ""}
            />

            <p>Channel Link Name</p>
            <input
              type="text"
              name=""
              id="placeholder"
              ref={link}
              placeholder={mustName? "Cannot process without link name" : 'example: "Stars"'}
              required
              title="Please fill out requirements"
            />
          </div>

          <div className={nightMode ? "newChannelBtnNight" : "newChannelBtn"}>
            <button
              onClick={() => {
                spinner || dispatch(menuActions.onSetNewChannel(false));
                dispatch(menuActions.onSetNewChannelMembers("clear"));
              }}
            >
              {spinner ? "Waiting" : "Cancel"}
            </button>

            {spinner ? (
              <div className="saveORnot">
                <div className="loader"></div>
              </div>
            ) : (
              <button
                style={
                  newChannelMembers.length === 0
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
                  newChannelMembers?.length !== 0 &&
                    (name?.current?.value?.trim() !== "" && link?.current?.value?.trim() !== ""
                      ? createChannel()
                      : setMustName(true));
                }}
              >
                Create
              </button>
            )}
          </div>
        </div>
      </div>
  );
}
