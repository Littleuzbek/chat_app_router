import { useEffect } from 'react'
import {  useNavigate } from 'react-router'

export default function Error() {
  const navigate = useNavigate()

  useEffect(()=>{
    navigate("/")
  },[])

  return (
    <div className='errorRoute'>
        <p>Something went wrong! Please try again later.</p>
    </div>
  )
}
