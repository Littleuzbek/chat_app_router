import React, { useState } from "react";
import defaultUser from "../../assets/defaultUser.png";

export default function AddingMembers({ chat, onSelect }) {
  const [checked, setChecked] = useState(false);
  // const nightMode = useSelector((state) => state.menu.nightMode);
  return (
    <div
      // className={nightMode ? "addingMemberNight" : "addingMember"}
      className="addingMember"
      key={chat?.[0]}
      onClick={() => {
        onSelect(chat[1]?.userInfo);
        setChecked(!checked);
      }}
      // style={
      //   checked
      //     ? nightMode
      //       ? { backgroundColor: "white", color: "black" }
      //       : { backgroundColor: "black", color: "white" }
      //     : {}
      // }
      style={checked ? { backgroundColor: "rgb(190, 190, 190)" } : {}}
    >
      <img
        src={
          chat[1]?.userInfo?.photoURL
            ? chat[1]?.userInfo?.photoURL
            : defaultUser
        }
        alt=""
      />
      <div className="addingMemberName">
        <p>{chat[1]?.userInfo?.displayName}</p>
      </div>
    </div>
  );
}
