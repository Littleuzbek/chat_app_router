import { useState } from "react";
import { FiMinusCircle } from "react-icons/fi";
import { GiQueenCrown } from "react-icons/gi";
import { AiOutlineLoading } from "react-icons/ai";
import defaultUser from '../../assets/defaultUser.png'
import { arrayRemove, deleteField, doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase";

export default function AboutMembers({ existingMembers, isAdmin, member, isGroup, documentId }) {
  const [deleteLoader, setDeleteLoader] = useState(false);

  const deleteFromMembers = async (deletingUser) => {
    try {
      setDeleteLoader(true);
      const collection = isGroup ? "userGroups" : "userChannels";

      for (let i = 0; i < existingMembers?.length; i++) {
        if (deletingUser?.uid !== existingMembers[i]?.uid) {
          await updateDoc(doc(db, collection, existingMembers[i]?.uid), {
            [documentId + ".members"]: arrayRemove({
              displayName: deletingUser.displayName,
              photoURL: deletingUser.photoURL,
              uid: deletingUser.uid,
            }),
          });
        } else {
          await updateDoc(doc(db, collection, deletingUser.uid), {
            [documentId]: deleteField(documentId),
          });
        }
      }
      setDeleteLoader(false);
    } catch (err) {
      console.log(err);
      setDeleteLoader(false);
    }
  };

  return (
    <>
      <div className="member" key={member?.uid}>
        <img src={member?.photoURL ? member?.photoURL : defaultUser} alt="" />
        {member?.admin ? (
          <p>
            {member?.displayName}
            <GiQueenCrown className="actioN" style={{ animation: "none" }} />
          </p>
        ) : (
          <p>
            {member?.displayName}
            {isAdmin &&
              (deleteLoader ? (
                <AiOutlineLoading
                  style={{ animation: "spinn .5s linear infinite" }}
                />
              ) : (
                <FiMinusCircle
                  className="actioN"
                  onClick={() => deleteFromMembers(member)}
                />
              ))}
          </p>
        )}
      </div>
    </>
  );
}
