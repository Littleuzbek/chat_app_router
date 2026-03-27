import { useEffect, useState } from "react";
import "./Condition.css";
import { useDispatch, useSelector } from "react-redux";
import failed from "../assets/failed.png";
import success from "../assets/check.png";
import { uiActions } from "../store/uiSlice";

export default function Condition() {
  const condition = useSelector((state) => state.ui.condition);
  const [mark, setMark] = useState(false);
  const dispatch = useDispatch();
  const arrayOfConditions = [
    {
      name: "SignUp success",
      value: true
    },
    {
      name: "Login success",
      value: true
    },
    {
      name: "Account deleted",
      value: true
    },
    {
      name: "Changes saved",
      value: true
    },
    {
      name: "Incorrect password",
      value: false
    },
    {
      name: "Weak password",
      value: false
    },
    {
      name: "Added successfully",
      value: true
    },
    {
      name: "Something went wrong! Please try again later",
      value: false
    },
    {
      name: "Message deleted",
      value: true
    },
    {
      name: "Chat deleted",
      value: true
    },
    {
      name: "Failed to delete",
      value: false
    },
    {
      name: "Please enter only image file",
      value: false
    }
  ]

  const TimeOut = () => {
    setTimeout(() => {
      dispatch(uiActions.setCondition(false));
    }, 2500);
  }

  useEffect(() => {
   for (let i = 0; i < arrayOfConditions?.length; i++) {
    if(arrayOfConditions[i]?.name === condition){
      setMark(arrayOfConditions[i]?.value); 
      return () => TimeOut();
    }
   }
   
  }, [condition]);

  return (
    <div className="conditionIndicator">
      {condition}
      {mark ? <img src={success} alt="" /> : <img src={failed} alt="" />}
    </div>
  );
}
